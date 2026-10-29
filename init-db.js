/* =========================================================
   FITNESS GUIDE (FIT GURU) - DATABASE INITIALIZATION SCRIPT
   =========================================================
   Executes schema.sql and seed.sql to automatically create
   the database, tables, views, triggers, and seed records.
   ========================================================= */

require("dotenv").config();
const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");

const DB_HOST = process.env.DB_HOST || "localhost";
const DB_PORT = parseInt(process.env.DB_PORT, 10) || 3306;
const DB_USER = process.env.DB_USER || "root";
const DB_PASSWORD = process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : "";
const DB_NAME = process.env.DB_NAME || "fitguru_db";

async function initializeDatabase() {
    console.log("=================================================");
    console.log("🛠️  FIT GURU - AUTOMATED MYSQL DATABASE SETUP");
    console.log("=================================================");
    console.log(`Connecting to MySQL host: ${DB_HOST}:${DB_PORT} as '${DB_USER}'...`);

    let connection;

    try {
        // Step 1: Connect to server without database to create fitguru_db
        connection = await mysql.createConnection({
            host: DB_HOST,
            port: DB_PORT,
            user: DB_USER,
            password: DB_PASSWORD,
            multipleStatements: true,
            charset: "utf8mb4"
        });

        console.log(" Connected to MySQL server successfully!");

        // Step 2: Read and execute schema.sql
        const schemaPath = path.join(__dirname, "schema.sql");
        if (!fs.existsSync(schemaPath)) {
            throw new Error(`schema.sql not found at ${schemaPath}`);
        }

        console.log(" Executing schema.sql to create database and tables...");
        let schemaSql = fs.readFileSync(schemaPath, "utf8");

        // Execute schema statements
        await connection.query(schemaSql);
        console.log(` Database '${DB_NAME}', tables, views, and indexes created successfully!`);

        // Step 3: Switch connection to DB_NAME
        await connection.changeUser({ database: DB_NAME });

        // Step 4: Read and execute seed.sql
        const seedPath = path.join(__dirname, "seed.sql");
        if (fs.existsSync(seedPath)) {
            console.log(" Executing seed.sql to populate initial datasets...");
            const seedSql = fs.readFileSync(seedPath, "utf8");
            await connection.query(seedSql);
            console.log(" Seed data inserted successfully!");
        }

        // Step 5: Verification audit
        console.log("\n=================================================");
        console.log("📊 DATABASE AUDIT & VERIFICATION REPORT");
        console.log("=================================================");

        const [tables] = await connection.query(`
            SELECT table_name, table_rows 
            FROM information_schema.tables 
            WHERE table_schema = ?
        `, [DB_NAME]);

        console.table(tables.map(t => ({
            Table: t.TABLE_NAME || t.table_name,
            Rows: t.TABLE_ROWS || t.table_rows
        })));

        const [userCount] = await connection.query("SELECT COUNT(*) AS total FROM users");
        const [exerciseCount] = await connection.query("SELECT COUNT(*) AS total FROM exercises");
        const [splitCount] = await connection.query("SELECT COUNT(*) AS total FROM workout_splits");
        const [dietCount] = await connection.query("SELECT COUNT(*) AS total FROM diet_templates");
        const [reviewCount] = await connection.query("SELECT COUNT(*) AS total FROM reviews");

        console.log(`👤 Users registered:          ${userCount[0].total}`);
        console.log(`🏋️ Exercises in library:      ${exerciseCount[0].total}`);
        console.log(`📅 Workout program splits:    ${splitCount[0].total}`);
        console.log(`🥗 Diet plan blueprints:      ${dietCount[0].total}`);
        console.log(`⭐ Community reviews:         ${reviewCount[0].total}`);
        console.log("=================================================");
        console.log("🎉 Database initialization completed successfully!");
        console.log("=================================================");

    } catch (err) {
        console.error("\n❌ Database setup encountered an error:", err.message);
        if (err.code === "ECONNREFUSED") {
            console.error(`\n⚠️  Could not connect to MySQL at ${DB_HOST}:${DB_PORT}.`);
            console.error("👉 Please ensure your MySQL server (XAMPP, WAMP, or standalone MySQL) is started.");
        }
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

if (require.main === module) {
    initializeDatabase();
}

module.exports = initializeDatabase;
