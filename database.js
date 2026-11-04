
// ======================================================
// HAVENHUB DATABASE CONNECTION
// ======================================================

const mysql = require("mysql2/promise");
const dotenv = require("dotenv");

// Load environment variables
dotenv.config();


// ======================================================
// CHECK ENVIRONMENT VARIABLES
// ======================================================

console.log("=================================");
console.log("Database configuration:");
console.log("DB_HOST:", process.env.DB_HOST);
console.log("DB_USER:", process.env.DB_USER);
console.log("DB_NAME:", process.env.DB_NAME);
console.log("DB_PORT:", process.env.DB_PORT);
console.log("DB_PASSWORD loaded:", !!process.env.DB_PASSWORD);
console.log("=================================");


// ======================================================
// CREATE MYSQL CONNECTION POOL
// ======================================================

const pool = mysql.createPool({

    host: process.env.DB_HOST || "localhost",

    user: process.env.DB_USER || "root",

    password: process.env.DB_PASSWORD,

    database: process.env.DB_NAME || "havenhub",

    port: Number(process.env.DB_PORT) || 3306,

    waitForConnections: true,

    connectionLimit: 10,

    queueLimit: 0

});


// ======================================================
// TEST DATABASE CONNECTION
// ======================================================

async function testDatabaseConnection() {

    try {

        const connection = await pool.getConnection();

        console.log("=================================");
        console.log("MySQL database connected successfully!");
        console.log("Database: havenhub");
        console.log("=================================");

        connection.release();

    } catch (error) {

        console.error("=================================");
        console.error("MySQL connection failed:");
        console.error(error.message);
        console.error("=================================");

    }

}


// Run database connection test
testDatabaseConnection();


// Export connection pool
module.exports = pool;

