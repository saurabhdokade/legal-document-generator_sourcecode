// const mysql = require("mysql2/promise");
// const fs = require("fs");
// require("dotenv").config();

// const ssl = process.env.DB_SSL_CA_PATH
//   ? { ca: fs.readFileSync(process.env.DB_SSL_CA_PATH, "utf8"), rejectUnauthorized: true }
//   : undefined;

// const db = mysql.createPool({
//   host: process.env.DB_HOST,
//   port: Number(process.env.DB_PORT || 3306),
//   user: process.env.DB_USER,
//   password: process.env.DB_PASSWORD,
//   database: process.env.DB_NAME,
//   ssl,
//   waitForConnections: true,
//   connectionLimit: 10,
//   queueLimit: 0
// });

// module.exports = db;

const mysql = require("mysql2/promise");
const fs = require("fs");
require("dotenv").config();

let ssl;

if (process.env.DB_SSL_CA_PATH) {
  ssl = {
    ca: fs.readFileSync(process.env.DB_SSL_CA_PATH, "utf8"),
    rejectUnauthorized: true
  };
} else {
  ssl = undefined;
}

const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: ssl,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Database connection check
async function checkDatabaseConnection() {
  try {
    const connection = await db.getConnection();

    if (connection) {
      console.log("Database connected successfully!");
    }

    connection.release();

  } catch (error) {
    console.log("Database connection failed!");
    console.log("Error:", error.message);
  }
}

checkDatabaseConnection();

module.exports = db;
