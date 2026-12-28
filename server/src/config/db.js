// ─── TiDB / MySQL2 — Auto-init DB + Table ────────────────────────────────────
require('dotenv').config();
const mysql = require('mysql2/promise');

const DB_NAME = process.env.DB_NAME || 'usermaster';

// ── Step 1: pool WITHOUT a database — used only during bootstrap ──────────────
const rootPool = mysql.createPool({
  host:               process.env.DB_HOST,
  port:               parseInt(process.env.DB_PORT || '4000', 10),
  user:               process.env.DB_USER,
  password:           process.env.DB_PASSWORD,
  // NO database here — TiDB allows connection without specifying one
  ssl:                { rejectUnauthorized: true },
  waitForConnections: true,
  connectionLimit:    3,
  queueLimit:         0,
  timezone:           '+00:00',
});

// ── Step 2: pool WITH the database — used by all controllers ──────────────────
let pool;

const getPool = () => pool;

// ── Auto-create database + table + seed data on first start ───────────────────
const initDB = async () => {
  const conn = await rootPool.getConnection();
  try {
    // 1. Create database
    await conn.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\``);
    console.log(` Database '${DB_NAME}' ready`);

    // 2. Switch to it
    await conn.query(`USE \`${DB_NAME}\``);

    // 3. Create users table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS users (
        id             VARCHAR(36)   NOT NULL PRIMARY KEY,
        emp_name       VARCHAR(100)  NOT NULL,
        neek_name      VARCHAR(50)   NULL,
        mobile         VARCHAR(30)   NOT NULL,
        email          VARCHAR(150)  NOT NULL,
        address        TEXT          NULL,
        role           JSON          NOT NULL,
        department     VARCHAR(50)   NOT NULL,
        status         TINYINT(1)    NOT NULL DEFAULT 1,
        marital_status VARCHAR(20)   NULL,
        dob            DATE          NULL,
        doa            DATE          NULL,
        created_at     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP
                                     ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uq_email  (email),
        UNIQUE KEY uq_mobile (mobile)
      )
    `);
    console.log(` Table 'users' ready`);

    // 4. Seed 5 sample rows (INSERT IGNORE skips if already exists)
    const seeds = [
      ['arun-sharma-001',   'Arun Sharma',   null,     '+91 98785 43210', 'arun.sharma@company.com',    null,                                           JSON.stringify(['mobile_dev','admin']),                                        'engineering',      1, null,      null,         null],
      ['elena-rostova-002', 'Elena Rostova', null,     '+1 555 234 5678',  'elena.r@company.com',         null,                                           JSON.stringify(['product_manager','manager','admin']),                        'product',          1, null,      null,         null],
      ['vikram-mehta-003',  'Vikram Mehta',  null,     '+91 91234 56789', 'vikram.m@company.com',        null,                                           JSON.stringify(['qa_tester']),                                                'qa',               0, null,      null,         null],
      ['sarah-jenkins-004', 'Sarah Jenkins', null,     '+1 555 000 1234',  'sarah.jenkins@company.com',   null,                                           JSON.stringify(['hr_executive']),                                             'hr',               1, null,      null,         null],
      ['john-doe-005',      'John Doe',      'Johnny', '+1 555 019 2834',  'john.doe@company.com',        '742 Evergreen Terrace, Springfield, OR 97477', JSON.stringify(['lead_mobile_dev','mobile_dev','admin','release_manager']), 'engineering_tech', 1, 'married', '1992-08-14', '2018-11-20'],
    ];

    for (const s of seeds) {
      await conn.query(`
        INSERT IGNORE INTO users
          (id, emp_name, neek_name, mobile, email, address, role,
           department, status, marital_status, dob, doa)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
      `, s);
    }
    console.log(` Seed data ready`);

  } finally {
    conn.release();
  }
};

// ── Create the app pool WITH database (called after initDB) ───────────────────
const createAppPool = () => {
  pool = mysql.createPool({
    host:               process.env.DB_HOST,
    port:               parseInt(process.env.DB_PORT || '4000', 10),
    user:               process.env.DB_USER,
    password:           process.env.DB_PASSWORD,
    database:           DB_NAME,
    ssl:                { rejectUnauthorized: true },
    waitForConnections: true,
    connectionLimit:    10,
    queueLimit:         0,
    timezone:           '+00:00',
  });
};

// ── Validate required env vars before attempting any connection ───────────────
const validateEnv = () => {
  const required = ['DB_HOST', 'DB_PORT', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'];
  const missing  = required.filter(k => !process.env[k]);
  if (missing.length > 0) {
    console.error(`\n FATAL: Missing required environment variables: ${missing.join(', ')}`);
    console.error(' Set these in Render Dashboard → Environment → Add Environment Variable\n');
    process.exit(1);
  }
};

// ── Main bootstrap — called once from index.js ────────────────────────────────
const bootstrap = async () => {
  validateEnv();
  try {
    console.log(` Connecting to TiDB: ${process.env.DB_HOST}`);
    await initDB();
    createAppPool();
    console.log(` TiDB bootstrap complete`);
  } catch (e) {
    console.error(` TiDB bootstrap failed: ${e.message}`);
    process.exit(1);
  }
};

module.exports = { getPool, bootstrap };
