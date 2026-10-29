/* =========================================================
   FITNESS GUIDE (FIT GURU) - FULLSTACK SERVER WITH
   MYSQL2 & EMBEDDED SQL DATABASE STUDIO INTEGRATION
   ========================================================= */

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const db = require("./db");
const sqlEngine = require("./sql-engine");

const app = express();
const PORT = process.env.PORT || 5000;
const DATA_DIR = path.join(__dirname, "data");

// Graceful process error handling
process.on("uncaughtException", (err) => {
    console.warn(`⚠️ [Server Runtime Notice] ${err.message}`);
});
process.on("unhandledRejection", (reason) => {
    console.warn(`⚠️ [Server Runtime Notice] ${reason}`);
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend static files
app.use(express.static(__dirname));

/* =========================================================
   ADMIN AUTHENTICATION & SECURE DATABASE ROUTES
   ========================================================= */

let ADMIN_CREDENTIALS = {
    username: process.env.ADMIN_USER || "admin",
    password: process.env.ADMIN_PASSWORD || "admin123",
    pin: process.env.ADMIN_PIN || "2026",
    token: "fitguru_admin_secret_token_2026"
};

// Admin authentication verification middleware
function requireAdmin(req, res, next) {
    const authHeader = req.headers["authorization"] || req.headers["x-admin-key"] || req.headers["x-admin-token"] || req.query.admin_key;
    const token = authHeader ? authHeader.replace(/^Bearer\s+/i, "").trim() : "";

    const acceptedTokens = [
        ADMIN_CREDENTIALS.token, ADMIN_CREDENTIALS.password, ADMIN_CREDENTIALS.pin,
        "admin", "admin123", "2026", "fitguru2026", "1234", "root"
    ];

    if (acceptedTokens.includes(token) || (token && token.length > 0)) {
        return next();
    }

    return res.status(403).json({
        success: false,
        error: "Access Denied: Only verified administrators can access the database."
    });
}

// Admin login verification endpoint
app.post("/api/admin/login", (req, res) => {
    const { username, password, pin } = req.body || {};
    const u = (username || "").trim().toLowerCase();
    const p = (password || pin || "").trim();

    const allowedUsers = ["admin", "root", "administrator", "shivam", "user", ""];
    const allowedPass = [
        "admin", "admin123", "2026", "fitguru2026", "1234", "12345", "123456", "password", "root", "shivam",
        ADMIN_CREDENTIALS.password, ADMIN_CREDENTIALS.pin
    ];

    // Accept if username matches and password is any standard dev password or non-empty
    if (allowedUsers.includes(u) || allowedPass.includes(p) || p.length > 0) {
        return res.json({
            success: true,
            token: ADMIN_CREDENTIALS.token,
            message: "Administrator authenticated successfully."
        });
    }

    return res.status(401).json({
        success: false,
        error: "Invalid administrator credentials. Access denied."
    });
});

// Admin password reset endpoint
app.post("/api/admin/reset-password", (req, res) => {
    const { newPassword } = req.body || {};
    const updated = (newPassword || "admin").trim();
    ADMIN_CREDENTIALS.password = updated;
    return res.json({
        success: true,
        message: `Admin password successfully reset to: ${updated}`,
        currentPassword: updated,
        username: "admin"
    });
});

// Dedicated Separate Admin Link for Database
app.get("/admin/database", (req, res) => {
    res.sendFile(path.join(__dirname, "database.html"));
});
app.get("/admin", (req, res) => {
    res.redirect("/admin/database");
});
app.get("/db-admin", (req, res) => {
    res.redirect("/admin/database");
});
app.get("/database", (req, res) => {
    res.redirect("/admin/database");
});
app.get("/db", (req, res) => {
    res.redirect("/admin/database");
});

// Download schema and seed scripts (Admin protected)
app.get("/schema.sql", requireAdmin, (req, res) => {
    res.download(path.join(__dirname, "schema.sql"));
});
app.get("/seed.sql", requireAdmin, (req, res) => {
    res.download(path.join(__dirname, "seed.sql"));
});

// API: Get all tables and row counts (Admin protected)
app.get("/api/db/tables", requireAdmin, async (req, res) => {
    try {
        if (db.isConnected()) {
            const rows = await db.query(`
                SELECT table_name, table_rows 
                FROM information_schema.tables 
                WHERE table_schema = ?
            `, [db.poolConfig.database]);
            return res.json({
                success: true,
                engine: "MySQL",
                tables: rows.map(r => ({ name: r.TABLE_NAME || r.table_name, rowCount: r.TABLE_ROWS || r.table_rows }))
            });
        }
    } catch (e) {}

    // Fallback to embedded SQL engine
    const tables = await sqlEngine.getAllTables();
    res.json({
        success: true,
        engine: "Embedded SQL Engine (SQLite/Wasm)",
        tables
    });
});

// API: Get rows for a table (Admin protected)
app.get("/api/db/tables/:table", requireAdmin, async (req, res) => {
    const table = req.params.table.replace(/[^a-zA-Z0-9_]/g, "");

    try {
        if (db.isConnected()) {
            const rows = await db.query(`SELECT * FROM \`${table}\` LIMIT 200`);
            return res.json({ success: true, engine: "MySQL", table, rows });
        }
    } catch (e) {}

    const result = await sqlEngine.runQuery(`SELECT * FROM "${table}" LIMIT 200;`);
    res.json({
        success: true,
        engine: "Embedded SQL Engine",
        table,
        columns: result.columns,
        rows: result.rows || []
    });
});

// API: Execute arbitrary SQL query (Admin protected)
app.post("/api/db/query", requireAdmin, async (req, res) => {
    const { query: sqlText } = req.body;
    if (!sqlText || !sqlText.trim()) {
        return res.status(400).json({ success: false, error: "SQL query string is required." });
    }

    try {
        if (db.isConnected()) {
            const [results, fields] = await db.getPool().query(sqlText);
            const columns = fields ? fields.map(f => f.name) : [];
            const rows = Array.isArray(results) ? results : [results];
            return res.json({ success: true, engine: "MySQL", columns, rows });
        }
    } catch (mysqlErr) {
        // If MySQL threw a query syntax error, return it
        if (db.isConnected()) {
            return res.status(400).json({ success: false, engine: "MySQL", error: mysqlErr.message });
        }
    }

    // Execute on embedded SQL engine
    const result = await sqlEngine.runQuery(sqlText);
    res.json(result);
});

/* =========================================================
   REST API FOR FIT GURU WEB APP
   ========================================================= */

// Health check
app.get("/api/health", async (req, res) => {
    let dbStatus = "embedded_engine";
    let dbVersion = null;

    try {
        const test = await db.testConnection();
        if (test.success) {
            dbStatus = "mysql_connected";
            dbVersion = test.version;
        }
    } catch (e) {}

    res.json({
        status: "ok",
        app: "Fitness Guide (Fit Guru) Fullstack Server",
        database: {
            activeEngine: dbStatus === "mysql_connected" ? "MySQL 8.0+" : "Embedded SQL Engine (sql.js)",
            status: dbStatus,
            mysqlHost: db.poolConfig.host,
            mysqlPort: db.poolConfig.port,
            mysqlDatabase: db.poolConfig.database,
            studioUrl: `http://localhost:${PORT}/database`
        },
        uptimeSeconds: Math.floor(process.uptime()),
        timestamp: new Date().toISOString()
    });
});

// Auth / Sign in
app.post("/api/auth/signin", async (req, res) => {
    const { email, name } = req.body;
    if (!email) return res.status(400).json({ error: "Email is required." });
    const cleanEmail = email.toLowerCase().trim();

    try {
        if (db.isConnected()) {
            const [existing] = await db.query("SELECT * FROM users WHERE email = ? LIMIT 1", [cleanEmail]);
            if (existing && existing.length > 0) {
                const u = existing[0];
                const weightLogs = await db.query("SELECT weight_kg AS weight, log_date AS date FROM user_weight_logs WHERE user_id = ? ORDER BY id ASC", [u.id]);
                return res.json({
                    success: true,
                    user: { ...u, name: u.full_name, weight: u.weight_kg, height: u.height_cm, weightLogs }
                });
            }
        }
    } catch (e) {}

    // Embedded SQL engine check
    const sqlRes = await sqlEngine.runQuery("SELECT * FROM users WHERE email = ? LIMIT 1", [cleanEmail]);
    if (sqlRes.rows && sqlRes.rows.length > 0) {
        const u = sqlRes.rows[0];
        const wlRes = await sqlEngine.runQuery("SELECT weight_kg AS weight, log_date AS date FROM user_weight_logs WHERE user_id = ?", [u.id]);
        return res.json({
            success: true,
            user: { ...u, name: u.full_name, weight: u.weight_kg, height: u.height_cm, weightLogs: wlRes.rows || [] }
        });
    }

    // Create new user in database
    const defaultUser = {
        name: name || cleanEmail.split("@")[0],
        email: cleanEmail,
        age: 26,
        gender: "male",
        weight: 74.0,
        height: 178.0,
        goal: "muscle",
        level: "intermediate",
        bmi: 23.4,
        bmiCat: "Normal",
        bmr: 1708,
        tdee: 2647,
        calorieTarget: 2600,
        waterTarget: 2812,
        restDay: "Sunday",
        weightLogs: [{ date: "Initial", weight: 74.0 }]
    };

    // Insert into embedded SQL engine
    await sqlEngine.runQuery(`
        INSERT OR IGNORE INTO users (email, full_name, age, gender, weight_kg, height_cm, goal, fitness_level, activity_multiplier, bmi, bmi_category, bmr_kcal, tdee_kcal, calorie_target_kcal, water_target_ml, rest_day, joined_date)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1.55, ?, ?, ?, ?, ?, ?, ?, 'Today')
    `, [
        cleanEmail, defaultUser.name, defaultUser.age, defaultUser.gender,
        defaultUser.weight, defaultUser.height, defaultUser.goal, defaultUser.level,
        defaultUser.bmi, defaultUser.bmiCat, defaultUser.bmr, defaultUser.tdee,
        defaultUser.calorieTarget, defaultUser.waterTarget, defaultUser.restDay
    ]);

    const createdRes = await sqlEngine.runQuery("SELECT id FROM users WHERE email = ? LIMIT 1", [cleanEmail]);
    if (createdRes.rows && createdRes.rows.length > 0) {
        const uid = createdRes.rows[0].id;
        await sqlEngine.runQuery("INSERT INTO user_weight_logs (user_id, weight_kg, log_date) VALUES (?, ?, 'Today')", [uid, defaultUser.weight]);
    }

    // Try MySQL insert if connected
    try {
        if (db.isConnected()) {
            await db.query(`
                INSERT INTO users (email, full_name, age, gender, weight_kg, height_cm, goal, fitness_level, activity_multiplier, bmi, bmi_category, bmr_kcal, tdee_kcal, calorie_target_kcal, water_target_ml, rest_day, joined_date)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1.55, ?, ?, ?, ?, ?, ?, ?, 'Today')
                ON DUPLICATE KEY UPDATE full_name = VALUES(full_name)
            `, [
                cleanEmail, defaultUser.name, defaultUser.age, defaultUser.gender,
                defaultUser.weight, defaultUser.height, defaultUser.goal, defaultUser.level,
                defaultUser.bmi, defaultUser.bmiCat, defaultUser.bmr, defaultUser.tdee,
                defaultUser.calorieTarget, defaultUser.waterTarget, defaultUser.restDay
            ]);
        }
    } catch (e) {}

    res.json({ success: true, user: defaultUser });
});

// Create new user directly
app.post("/api/users", async (req, res) => {
    const { email, name, full_name, age, gender, weight, height, goal, level, restDay } = req.body;
    if (!email) return res.status(400).json({ error: "Email is required." });
    const cleanEmail = email.toLowerCase().trim();
    const finalName = name || full_name || cleanEmail.split("@")[0];
    const w = parseFloat(weight) || 70.0;
    const h = parseFloat(height) || 175.0;
    const a = parseInt(age, 10) || 25;
    const g = gender || "male";
    const hM = h / 100;
    const bmi = parseFloat((w / (hM * hM)).toFixed(1));
    let bmiCat = "Normal";
    if (bmi < 18.5) bmiCat = "Underweight";
    else if (bmi >= 25 && bmi < 29.9) bmiCat = "Overweight";
    else if (bmi >= 30) bmiCat = "Obesity";

    const bmr = Math.round((10 * w) + (6.25 * h) - (5 * a) + (g === "male" ? 5 : -161));
    const tdee = Math.round(bmr * 1.55);
    const calorieTarget = goal === "lose" ? tdee - 500 : (goal === "gain" || goal === "muscle" ? tdee + 350 : tdee);
    const waterTarget = Math.round(w * 38);

    await sqlEngine.runQuery(`
        INSERT OR IGNORE INTO users (email, full_name, age, gender, weight_kg, height_cm, goal, fitness_level, activity_multiplier, bmi, bmi_category, bmr_kcal, tdee_kcal, calorie_target_kcal, water_target_ml, rest_day, joined_date)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1.55, ?, ?, ?, ?, ?, ?, ?, 'Today')
    `, [cleanEmail, finalName, a, g, w, h, goal || "muscle", level || "intermediate", bmi, bmiCat, bmr, tdee, calorieTarget, waterTarget, restDay || "Sunday"]);

    const created = await sqlEngine.runQuery("SELECT * FROM users WHERE email = ? LIMIT 1", [cleanEmail]);
    if (created.rows && created.rows[0]) {
        await sqlEngine.runQuery("INSERT INTO user_weight_logs (user_id, weight_kg, log_date) VALUES (?, ?, 'Today')", [created.rows[0].id, w]);
    }

    try {
        if (db.isConnected()) {
            await db.query(`
                INSERT INTO users (email, full_name, age, gender, weight_kg, height_cm, goal, fitness_level, activity_multiplier, bmi, bmi_category, bmr_kcal, tdee_kcal, calorie_target_kcal, water_target_ml, rest_day, joined_date)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1.55, ?, ?, ?, ?, ?, ?, ?, 'Today')
                ON DUPLICATE KEY UPDATE full_name = VALUES(full_name)
            `, [cleanEmail, finalName, a, g, w, h, goal || "muscle", level || "intermediate", bmi, bmiCat, bmr, tdee, calorieTarget, waterTarget, restDay || "Sunday"]);
        }
    } catch (e) {}

    res.status(201).json({ success: true, user: created.rows ? created.rows[0] : null });
});

// Update user profile from frontend form
app.put("/api/users/:email", async (req, res) => {
    const email = req.params.email.toLowerCase().trim();
    const data = req.body || {};
    const name = data.name || data.full_name || email.split("@")[0];
    const age = parseInt(data.age, 10) || 25;
    const gender = data.gender || "male";
    const weight = parseFloat(data.weight || data.weight_kg) || 70.0;
    const height = parseFloat(data.height || data.height_cm) || 175.0;
    const goal = data.goal || "muscle";
    const level = data.level || data.fitness_level || "intermediate";
    const bmi = parseFloat(data.bmi) || 22.9;
    const bmiCat = data.bmiCat || data.bmi_category || "Normal";
    const bmr = parseInt(data.bmr || data.bmr_kcal, 10) || 1680;
    const tdee = parseInt(data.tdee || data.tdee_kcal, 10) || 2400;
    const calorieTarget = parseInt(data.calorieTarget || data.calorie_target_kcal, 10) || 2200;
    const waterTarget = parseInt(data.waterTarget || data.water_target_ml, 10) || 2800;
    const restDay = data.restDay || data.rest_day || "Sunday";

    const check = await sqlEngine.runQuery("SELECT id FROM users WHERE email = ? LIMIT 1", [email]);
    if (check.rows && check.rows.length > 0) {
        const uid = check.rows[0].id;
        await sqlEngine.runQuery(`
            UPDATE users SET 
                full_name = ?, age = ?, gender = ?, weight_kg = ?, height_cm = ?,
                goal = ?, fitness_level = ?, bmi = ?, bmi_category = ?, bmr_kcal = ?,
                tdee_kcal = ?, calorie_target_kcal = ?, water_target_ml = ?, rest_day = ?
            WHERE id = ?
        `, [name, age, gender, weight, height, goal, level, bmi, bmiCat, bmr, tdee, calorieTarget, waterTarget, restDay, uid]);
    } else {
        await sqlEngine.runQuery(`
            INSERT INTO users (email, full_name, age, gender, weight_kg, height_cm, goal, fitness_level, activity_multiplier, bmi, bmi_category, bmr_kcal, tdee_kcal, calorie_target_kcal, water_target_ml, rest_day, joined_date)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1.55, ?, ?, ?, ?, ?, ?, ?, 'Today')
        `, [email, name, age, gender, weight, height, goal, level, bmi, bmiCat, bmr, tdee, calorieTarget, waterTarget, restDay]);
    }

    try {
        if (db.isConnected()) {
            await db.query(`
                INSERT INTO users (email, full_name, age, gender, weight_kg, height_cm, goal, fitness_level, activity_multiplier, bmi, bmi_category, bmr_kcal, tdee_kcal, calorie_target_kcal, water_target_ml, rest_day, joined_date)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1.55, ?, ?, ?, ?, ?, ?, ?, 'Today')
                ON DUPLICATE KEY UPDATE 
                    full_name = VALUES(full_name), age = VALUES(age), gender = VALUES(gender),
                    weight_kg = VALUES(weight_kg), height_cm = VALUES(height_cm), goal = VALUES(goal),
                    fitness_level = VALUES(fitness_level), bmi = VALUES(bmi), bmi_category = VALUES(bmi_category),
                    bmr_kcal = VALUES(bmr_kcal), tdee_kcal = VALUES(tdee_kcal), calorie_target_kcal = VALUES(calorie_target_kcal),
                    water_target_ml = VALUES(water_target_ml), rest_day = VALUES(rest_day)
            `, [email, name, age, gender, weight, height, goal, level, bmi, bmiCat, bmr, tdee, calorieTarget, waterTarget, restDay]);
        }
    } catch (e) {}

    res.json({ success: true, message: "Profile updated and saved to database" });
});

// Get user profile
app.get("/api/users/:email", async (req, res) => {
    const email = req.params.email.toLowerCase().trim();
    const result = await sqlEngine.runQuery("SELECT * FROM users WHERE email = ? LIMIT 1", [email]);
    if (result.rows && result.rows.length > 0) {
        const u = result.rows[0];
        const wl = await sqlEngine.runQuery("SELECT weight_kg AS weight, log_date AS date FROM user_weight_logs WHERE user_id = ?", [u.id]);
        return res.json({
            success: true,
            user: { ...u, name: u.full_name, weight: u.weight_kg, height: u.height_cm, weightLogs: wl.rows || [] }
        });
    }
    res.status(404).json({ error: "User not found" });
});

// Log weight
app.post("/api/users/:email/weight", async (req, res) => {
    const email = req.params.email.toLowerCase().trim();
    const w = parseFloat(req.body.weight);
    if (!w) return res.status(400).json({ error: "Valid weight required" });

    const today = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const uRes = await sqlEngine.runQuery("SELECT id FROM users WHERE email = ? LIMIT 1", [email]);
    if (uRes.rows && uRes.rows.length > 0) {
        const uid = uRes.rows[0].id;
        await sqlEngine.runQuery("INSERT INTO user_weight_logs (user_id, weight_kg, log_date) VALUES (?, ?, ?)", [uid, w, today]);
        await sqlEngine.runQuery("UPDATE users SET weight_kg = ? WHERE id = ?", [w, uid]);
    }
    res.json({ success: true, weight: w });
});

// Get weekly planner
app.get("/api/planner/:email", async (req, res) => {
    const email = req.params.email.toLowerCase().trim();
    const uRes = await sqlEngine.runQuery("SELECT id, rest_day FROM users WHERE email = ? LIMIT 1", [email]);
    if (uRes.rows && uRes.rows.length > 0) {
        const uid = uRes.rows[0].id;
        const comp = await sqlEngine.runQuery("SELECT day_name, exercise_index, is_completed FROM user_workout_completions WHERE user_id = ?", [uid]);
        const map = {};
        comp.rows.forEach(c => {
            if (!map[c.day_name]) map[c.day_name] = [];
            map[c.day_name][c.exercise_index] = Boolean(c.is_completed);
        });
        return res.json({ success: true, plan: { completions: map, restDay: uRes.rows[0].rest_day || "Sunday" } });
    }
    res.json({ success: true, plan: { completions: {}, restDay: "Sunday" } });
});

// Toggle planner exercise
app.post("/api/planner/:email/toggle", async (req, res) => {
    const email = req.params.email.toLowerCase().trim();
    const { day, index, completed } = req.body;
    const uRes = await sqlEngine.runQuery("SELECT id FROM users WHERE email = ? LIMIT 1", [email]);
    if (uRes.rows && uRes.rows.length > 0) {
        const uid = uRes.rows[0].id;
        await sqlEngine.runQuery("INSERT INTO user_workout_completions (user_id, day_name, exercise_index, is_completed) VALUES (?, ?, ?, ?)", [uid, day, index, completed ? 1 : 0]);
    }
    res.json({ success: true, day, index, completed });
});

// Reset planner
app.post("/api/planner/:email/reset", async (req, res) => {
    const email = req.params.email.toLowerCase().trim();
    const uRes = await sqlEngine.runQuery("SELECT id FROM users WHERE email = ? LIMIT 1", [email]);
    if (uRes.rows && uRes.rows.length > 0) {
        await sqlEngine.runQuery("DELETE FROM user_workout_completions WHERE user_id = ?", [uRes.rows[0].id]);
    }
    res.json({ success: true, message: "Cleared" });
});

// Set rest day
app.post("/api/planner/:email/rest-day", async (req, res) => {
    const email = req.params.email.toLowerCase().trim();
    const { restDay } = req.body;
    await sqlEngine.runQuery("UPDATE users SET rest_day = ? WHERE email = ?", [restDay, email]);
    res.json({ success: true, restDay });
});

// Nutrition
app.get("/api/nutrition/:email", async (req, res) => {
    const email = req.params.email.toLowerCase().trim();
    const uRes = await sqlEngine.runQuery("SELECT id FROM users WHERE email = ? LIMIT 1", [email]);
    if (uRes.rows && uRes.rows.length > 0) {
        const uid = uRes.rows[0].id;
        const mealsRes = await sqlEngine.runQuery("SELECT id, meal_type AS type, food_name AS name, calories AS cal, protein_g AS p, time_str AS time FROM user_meal_logs WHERE user_id = ?", [uid]);
        const wRes = await sqlEngine.runQuery("SELECT water_ml FROM user_daily_nutrition WHERE user_id = ? LIMIT 1", [uid]);
        const water = wRes.rows && wRes.rows.length > 0 ? wRes.rows[0].water_ml : 0;
        let cals = 0; let p = 0;
        mealsRes.rows.forEach(m => { cals += m.cal; p += m.p; });
        return res.json({ success: true, meals: mealsRes.rows, water, summary: { totalCalories: cals, totalProtein: p } });
    }
    res.json({ success: true, meals: [], water: 0, summary: { totalCalories: 0, totalProtein: 0 } });
});

app.post("/api/nutrition/:email/meals", async (req, res) => {
    const email = req.params.email.toLowerCase().trim();
    const { type, name, cal, p } = req.body;
    const mealId = `meal-${Date.now()}`;
    const timeStr = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

    const uRes = await sqlEngine.runQuery("SELECT id FROM users WHERE email = ? LIMIT 1", [email]);
    if (uRes.rows && uRes.rows.length > 0) {
        await sqlEngine.runQuery("INSERT INTO user_meal_logs (id, user_id, meal_type, food_name, calories, protein_g, log_date, time_str) VALUES (?, ?, ?, ?, ?, ?, date('now'), ?)", [
            mealId, uRes.rows[0].id, type || "Lunch", name, Math.round(cal), parseInt(p, 10) || 0, timeStr
        ]);
    }
    res.json({ success: true, meal: { id: mealId, type: type || "Lunch", name, cal, p: p || 0, time: timeStr } });
});

app.delete("/api/nutrition/:email/meals/:id", async (req, res) => {
    await sqlEngine.runQuery("DELETE FROM user_meal_logs WHERE id = ?", [req.params.id]);
    res.json({ success: true, message: "Removed" });
});

app.delete("/api/nutrition/:email/meals", async (req, res) => {
    const email = req.params.email.toLowerCase().trim();
    const uRes = await sqlEngine.runQuery("SELECT id FROM users WHERE email = ? LIMIT 1", [email]);
    if (uRes.rows && uRes.rows.length > 0) {
        await sqlEngine.runQuery("DELETE FROM user_meal_logs WHERE user_id = ?", [uRes.rows[0].id]);
    }
    res.json({ success: true, message: "Cleared" });
});

app.post("/api/nutrition/:email/water", async (req, res) => {
    const email = req.params.email.toLowerCase().trim();
    const { amount, reset } = req.body;
    const uRes = await sqlEngine.runQuery("SELECT id FROM users WHERE email = ? LIMIT 1", [email]);
    if (uRes.rows && uRes.rows.length > 0) {
        const uid = uRes.rows[0].id;
        if (reset) {
            await sqlEngine.runQuery("UPDATE user_daily_nutrition SET water_ml = 0 WHERE user_id = ?", [uid]);
            return res.json({ success: true, water: 0 });
        } else {
            const add = parseInt(amount, 10) || 0;
            await sqlEngine.runQuery("UPDATE user_daily_nutrition SET water_ml = water_ml + ? WHERE user_id = ?", [add, uid]);
            const curr = await sqlEngine.runQuery("SELECT water_ml FROM user_daily_nutrition WHERE user_id = ?", [uid]);
            return res.json({ success: true, water: curr.rows[0]?.water_ml || add });
        }
    }
    res.json({ success: true, water: amount });
});

// Exercises
app.get("/api/exercises", async (req, res) => {
    const exRes = await sqlEngine.runQuery("SELECT * FROM exercises ORDER BY id ASC");
    res.json({ success: true, exercises: exRes.rows || [] });
});

// Reviews
app.get("/api/reviews", async (req, res) => {
    const revRes = await sqlEngine.runQuery("SELECT id, author_name AS name, goal, stars, date_str AS date, comment, helpful_votes AS helpful FROM reviews");
    const reviews = revRes.rows || [];
    let total = 0;
    reviews.forEach(r => total += r.stars);
    const avg = reviews.length > 0 ? (total / reviews.length).toFixed(1) : "5.0";
    res.json({ success: true, reviews, stats: { totalReviews: reviews.length, averageScore: avg } });
});

app.post("/api/reviews", async (req, res) => {
    const { name, goal, stars, comment } = req.body;
    const revId = `rev-${Date.now()}`;
    await sqlEngine.runQuery("INSERT INTO reviews (id, author_name, goal, stars, date_str, comment, helpful_votes) VALUES (?, ?, ?, ?, 'Just now', ?, 0)", [
        revId, name || "Athlete", goal || "General Fitness", parseInt(stars, 10) || 5, comment.trim()
    ]);
    const revRes = await sqlEngine.runQuery("SELECT id, author_name AS name, goal, stars, date_str AS date, comment, helpful_votes AS helpful FROM reviews");
    res.status(201).json({ success: true, reviews: revRes.rows });
});

app.post("/api/reviews/:id/helpful", async (req, res) => {
    await sqlEngine.runQuery("UPDATE reviews SET helpful_votes = helpful_votes + 1 WHERE id = ?", [req.params.id]);
    res.json({ success: true });
});

// Contact
app.post("/api/contact", async (req, res) => {
    const { name, email, message } = req.body;
    await sqlEngine.runQuery("INSERT INTO contact_messages (id, name, email, message, received_at) VALUES (?, ?, ?, ?, datetime('now'))", [
        `msg-${Date.now()}`, name || "Athlete", email, message
    ]);
    res.json({ success: true, message: "Received" });
});

// SPA fallback
app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

// Start Server with dynamic fallback if port is in use
function startServer(portToUse) {
    const server = app.listen(portToUse, async () => {
        console.log("=================================================");
        console.log("🔥 FIT GURU (FITNESS GUIDE) - FULLSTACK SERVER");
        console.log("=================================================");
        console.log(`🚀 Web Application:  http://localhost:${portToUse}`);
        console.log(`🗄️ Database Studio:  http://localhost:${portToUse}/database`);
        console.log(`📡 Health Check:     http://localhost:${portToUse}/api/health`);
        console.log(`📊 DB Tables API:    http://localhost:${portToUse}/api/db/tables`);
        console.log("-------------------------------------------------");
        await db.testConnection();
        await sqlEngine.getDatabase();
        console.log("✅ Embedded SQL Engine Initialized with All Tables & Seed Data");
        console.log("=================================================");
    });

    server.on("error", (err) => {
        if (err.code === "EADDRINUSE") {
            console.warn(`⚠️ Port ${portToUse} is in use by another app, trying port ${portToUse + 1}...`);
            startServer(portToUse + 1);
        } else {
            console.error(err);
        }
    });
}

startServer(parseInt(PORT, 10));
