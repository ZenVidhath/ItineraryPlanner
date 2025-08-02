// travel-planner-be/config/db.js
const mysql = require('mysql2/promise'); // Using promise-based API
const dotenv = require('dotenv');

dotenv.config();

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Test connection (optional, but good practice)
pool.getConnection()
    .then(connection => {
        console.log('Successfully connected to the database!');
        connection.release(); // Release the connection back to the pool
    })
    .catch(err => {
        console.error('Error connecting to the database:', err.message);
        // Exit process if database connection fails critically at startup
        process.exit(1);
    });

module.exports = pool;