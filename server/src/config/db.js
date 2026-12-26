// ─── TiDB / MySQL2 Connection Pool ───────────────────────────────────────────
require('dotenv').config();
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host:               process.env.DB_HOST,
  port:               parseInt(process.env.DB_PORT || '4000', 10),
  user:               process.env.DB_USER,
  password:           process.env.DB_PASSWORD,
  database:           process.env.DB_NAME || 'usermaster',
  ssl:                process.env.DB_SSL === 'true' ? { rejectUnauthorized: true } : false,
  waitForConnections: true,
  connectionLimit:    10,
  queueLimit:         0,
  timezone:           '+00:00',
});

// Test connection on startup
const testConnection = async () => {
  try {
    const conn = await pool.getConnection();
    console.log(' TiDB connected:', process.env.DB_HOST);
    conn.release();
  } catch (e) {
    console.error(' TiDB connection failed:', e.message);
    process.exit(1);
  }
};

module.exports = { pool, testConnection };
