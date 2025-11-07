const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true // Important to get dates as strings
});

// Test the connection
pool.getConnection()
  .then(connection => {
    console.log('MySQL Database connected successfully!');
    connection.release();
  })
  .catch(error => {
    console.error('Error connecting to MySQL database:', error.message);
    if(error.code === 'ER_BAD_DB_ERROR') {
        console.error(`Database '${process.env.DB_NAME}' does not exist. Please create it first.`);
    } else if (error.code === 'ECONNREFUSED') {
        console.error('MySQL connection refused. Is the MySQL server running?');
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
        console.error('Access denied for user. Please check your DB_USER and DB_PASSWORD in the .env file.');
    }
  });


module.exports = pool;
