// ─── User Controller — TiDB / MySQL ──────────────────────────────────────────
// All 5 CRUD operations using parameterised MySQL queries.
// Plain Query Params — no special syntax needed in Postman.

const { getPool }                         = require('../config/db');
const pool = { query: (...a) => getPool().query(...a) };
const { buildListQuery, sanitizeUserPayload } = require('../utils/queryBuilder');

// ── Helpers ───────────────────────────────────────────────────────────────────
const ok  = (res, data, meta = {}, status = 200) =>
  res.status(status).json({ success: true, data, ...meta });

const err = (res, message, status = 400, details = null) =>
  res.status(status).json({ success: false, message, ...(details ? { details } : {}) });

// Parse role JSON from DB back to JS array
const parseRow = (row) => {
  if (!row) return null;
  return {
    ...row,
    role:   typeof row.role === 'string' ? JSON.parse(row.role) : (row.role || []),
    status: Number(row.status),
    dob:    row.dob    ? row.dob.toISOString().split('T')[0]    : null,
    doa:    row.doa    ? row.doa.toISOString().split('T')[0]    : null,
    created_at: row.created_at ? row.created_at.toISOString() : null,
    updated_at: row.updated_at ? row.updated_at.toISOString() : null,
  };
};

// ════════════════════════════════════════════════════════════════════════════════
// GET /api/users
// Query Params (all plain): search, status, department, role, sort, order, page, limit
// ════════════════════════════════════════════════════════════════════════════════
const getUsers = async (req, res) => {
  try {
    const { dataSql, countSql, dataParams, countParams, page, pageSize } =
      buildListQuery(req.query);

    const [[countRow], [rows]] = await Promise.all([
      pool.query(countSql, countParams),
      pool.query(dataSql,  dataParams),
    ]);

    const total = Number(countRow[0]?.total || 0);
    const data  = rows.map(parseRow);

    return ok(res, data, {
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    });

  } catch (e) {
    return err(res, `Server error: ${e.message}`, 500);
  }
};

// ════════════════════════════════════════════════════════════════════════════════
// GET /api/users/:id
// ════════════════════════════════════════════════════════════════════════════════
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) return err(res, 'User ID is required', 400);

    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
    if (!rows.length) return err(res, 'User not found', 404);

    return ok(res, parseRow(rows[0]));

  } catch (e) {
    return err(res, `Server error: ${e.message}`, 500);
  }
};

// ════════════════════════════════════════════════════════════════════════════════
// POST /api/users — Create
// ════════════════════════════════════════════════════════════════════════════════
const createUser = async (req, res) => {
  try {
    const { payload, errors } = sanitizeUserPayload(req.body);
    if (errors.length > 0) {
      return res.status(422).json({ success: false, message: 'Validation failed', errors });
    }

    const id = require('crypto').randomUUID();
    await pool.query(
      `INSERT INTO users
         (id, emp_name, neek_name, mobile, email, address, role, department,
          status, marital_status, dob, doa)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        id,
        payload.emp_name,
        payload.neek_name,
        payload.mobile,
        payload.email,
        payload.address,
        payload.role,          // already JSON.stringify'd in sanitizer
        payload.department,
        payload.status,
        payload.marital_status,
        payload.dob,
        payload.doa,
      ],
    );

    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
    return ok(res, parseRow(rows[0]), {}, 201);

  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') {
      const msg = e.message.includes('email')
        ? 'Email already exists'
        : 'Mobile number already exists';
      return err(res, msg, 409);
    }
    return err(res, `Server error: ${e.message}`, 500);
  }
};

// ════════════════════════════════════════════════════════════════════════════════
// PUT /api/users/:id — Full update
// ════════════════════════════════════════════════════════════════════════════════
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) return err(res, 'User ID is required', 400);

    const { payload, errors } = sanitizeUserPayload(req.body);
    if (errors.length > 0) {
      return res.status(422).json({ success: false, message: 'Validation failed', errors });
    }

    const [check] = await pool.query('SELECT id FROM users WHERE id = ?', [id]);
    if (!check.length) return err(res, 'User not found', 404);

    await pool.query(
      `UPDATE users SET
         emp_name=?, neek_name=?, mobile=?, email=?, address=?,
         role=?, department=?, status=?, marital_status=?, dob=?, doa=?
       WHERE id=?`,
      [
        payload.emp_name, payload.neek_name, payload.mobile,
        payload.email,    payload.address,   payload.role,
        payload.department, payload.status,  payload.marital_status,
        payload.dob,      payload.doa,       id,
      ],
    );

    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
    return ok(res, parseRow(rows[0]));

  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') {
      const msg = e.message.includes('email')
        ? 'Email already exists'
        : 'Mobile number already exists';
      return err(res, msg, 409);
    }
    return err(res, `Server error: ${e.message}`, 500);
  }
};

// ════════════════════════════════════════════════════════════════════════════════
// PATCH /api/users/:id — Partial update (status toggle, single field etc.)
// ════════════════════════════════════════════════════════════════════════════════
const patchUser = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) return err(res, 'User ID is required', 400);

    if (!req.body || Object.keys(req.body).length === 0) {
      return err(res, 'Request body cannot be empty for PATCH', 400);
    }

    // Strip system-only fields
    const safe = { ...req.body };
    delete safe.id;
    delete safe.created_at;
    delete safe.updated_at;

    // Validate status if provided
    if (safe.status !== undefined) {
      safe.status = Number(safe.status);
      if (safe.status !== 0 && safe.status !== 1) {
        return err(res, 'status must be 0 (Inactive) or 1 (Active)', 422);
      }
    }

    // Stringify role if provided
    if (safe.role !== undefined) {
      safe.role = JSON.stringify(Array.isArray(safe.role) ? safe.role : [safe.role]);
    }

    const [check] = await pool.query('SELECT id FROM users WHERE id = ?', [id]);
    if (!check.length) return err(res, 'User not found', 404);

    // Build dynamic SET clause
    const setClauses = Object.keys(safe).map(k => `${k} = ?`).join(', ');
    const setValues  = Object.values(safe);

    await pool.query(
      `UPDATE users SET ${setClauses} WHERE id = ?`,
      [...setValues, id],
    );

    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
    return ok(res, parseRow(rows[0]));

  } catch (e) {
    return err(res, `Server error: ${e.message}`, 500);
  }
};

// ════════════════════════════════════════════════════════════════════════════════
// DELETE /api/users/:id
// ════════════════════════════════════════════════════════════════════════════════
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) return err(res, 'User ID is required', 400);

    const [check] = await pool.query('SELECT id FROM users WHERE id = ?', [id]);
    if (!check.length) return err(res, 'User not found', 404);

    await pool.query('DELETE FROM users WHERE id = ?', [id]);
    return ok(res, { id, message: 'User deleted successfully' });

  } catch (e) {
    return err(res, `Server error: ${e.message}`, 500);
  }
};

module.exports = { getUsers, getUserById, createUser, updateUser, patchUser, deleteUser };
