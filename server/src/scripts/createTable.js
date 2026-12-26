// ─── Run once to create the users table in TiDB ──────────────────────────────
// Command: node src/scripts/createTable.js
require('dotenv').config();
const { pool } = require('../config/db');

const run = async () => {
  const conn = await pool.getConnection();

  // Create database if not exists
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`usermaster\``);
  await conn.query(`USE \`usermaster\``);

  // Create users table
  await conn.query(`
    CREATE TABLE IF NOT EXISTS users (
      id            VARCHAR(36)   NOT NULL DEFAULT (UUID()) PRIMARY KEY,
      emp_name      VARCHAR(100)  NOT NULL,
      neek_name     VARCHAR(50)   NULL,
      mobile        VARCHAR(20)   NOT NULL UNIQUE,
      email         VARCHAR(150)  NOT NULL UNIQUE,
      address       TEXT          NULL,
      role          JSON          NOT NULL DEFAULT ('[]'),
      department    VARCHAR(50)   NOT NULL,
      status        TINYINT(1)    NOT NULL DEFAULT 1,
      marital_status VARCHAR(20)  NULL,
      dob           DATE          NULL,
      doa           DATE          NULL,
      created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      CONSTRAINT chk_status      CHECK (status IN (0,1)),
      CONSTRAINT chk_marital     CHECK (marital_status IS NULL OR marital_status IN ('single','married','divorced','widowed')),
      CONSTRAINT chk_department  CHECK (department IN ('engineering','engineering_tech','product','management','hr','qa','design','sales','finance'))
    )
  `);
  console.log(' Table "users" created (or already exists)');

  // Seed 5 sample rows
  const seeds = [
    ['Arun Sharma',   null,     '+91 98785 43210', 'arun.sharma@company.com',    null,                                           JSON.stringify(['mobile_dev','admin']),                                        'engineering',      1, null,      null,         null],
    ['Elena Rostova', null,     '+1 555 234 5678',  'elena.r@company.com',         null,                                           JSON.stringify(['product_manager','manager','admin']),                        'product',          1, null,      null,         null],
    ['Vikram Mehta',  null,     '+91 91234 56789', 'vikram.m@company.com',        null,                                           JSON.stringify(['qa_tester']),                                                'qa',               0, null,      null,         null],
    ['Sarah Jenkins', null,     '+1 555 000 1234',  'sarah.jenkins@company.com',   null,                                           JSON.stringify(['hr_executive']),                                             'hr',               1, null,      null,         null],
    ['John Doe',      'Johnny', '+1 555 019 2834',  'john.doe@company.com',        '742 Evergreen Terrace, Springfield, OR 97477', JSON.stringify(['lead_mobile_dev','mobile_dev','admin','release_manager']), 'engineering_tech', 1, 'married', '1992-08-14', '2018-11-20'],
  ];

  for (const s of seeds) {
    await conn.query(`
      INSERT IGNORE INTO users
        (emp_name, neek_name, mobile, email, address, role, department, status, marital_status, dob, doa)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)
    `, s);
  }
  console.log(' Seed data inserted (duplicates skipped)');

  conn.release();
  process.exit(0);
};

run().catch(e => { console.error(e.message); process.exit(1); });
