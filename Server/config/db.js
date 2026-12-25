const mysql = require("mysql2");
require("dotenv").config();

const isProduction = process.env.NODE_ENV === "production";

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    ...(isProduction
        ? {
            ssl: {
                rejectUnauthorized: true
            }
        }
        : {
            allowPublicKeyRetrieval: true,
            ssl: false
        })
});

db.connect((err) => {
    if (err) {
        console.log("Database Connection Failed:", err.message);
        return;
    }

    console.log("MySQL Connected Successfully!");
});

module.exports = db;