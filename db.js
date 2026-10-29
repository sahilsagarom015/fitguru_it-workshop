/* =========================================================
   FITNESS GUIDE (FIT GURU) - MYSQL2 DATABASE CONNECTOR
   ========================================================= */

require("dotenv").config();
const mysql = require("mysql2/promise");

// Connection pool configuration
const poolConfig = {
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : "",
    database: process.env.DB_NAME || "fitguru_db",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    decimalNumbers: true,
    charset: "utf8mb4"
};

let pool = null;
let isConnected = false;

function getPool() {
    if (!pool) {
        pool = mysql.createPool(poolConfig);
        try {
            if (pool.pool) {
                pool.pool.on("error", (err) => {
                    isConnected = false;
                });
            }
        } catch (e) {}
    }
    return pool;
}

/**
 * Test MySQL connection
 */
async function testConnection() {
    try {
        const p = getPool();
        const connection = await p.getConnection();
        const [rows] = await connection.query("SELECT 1 AS active, VERSION() AS mysql_version");
        connection.release();
        isConnected = true;
        console.log(`✅ [MySQL Connected] Running MySQL Version: ${rows[0]?.mysql_version} (Database: ${poolConfig.database})`);
        return { success: true, version: rows[0]?.mysql_version };
    } catch (err) {
        isConnected = false;
        console.warn(`⚠️ [MySQL Connection Warning] ${err.message}`);
        console.warn(`👉 Ensure your MySQL service (e.g. XAMPP, MySQL Server) is running on ${poolConfig.host}:${poolConfig.port}`);
        return { success: false, error: err.message };
    }
}

/**
 * Execute parameterized SQL query
 */
async function query(sql, params = []) {
    const p = getPool();
    const [results, fields] = await p.query(sql, params);
    return results;
}

/**
 * Execute parameterized SQL statement
 */
async function execute(sql, params = []) {
    const p = getPool();
    const [results, fields] = await p.execute(sql, params);
    return results;
}

module.exports = {
    getPool,
    query,
    execute,
    testConnection,
    poolConfig,
    isConnected: () => isConnected
};
