// ─── Query Builder — TiDB / MySQL ────────────────────────────────────────────
// Builds parameterised SQL from plain Express req.query values.
// Callers use: status=1, department=engineering, role=admin
// No special syntax needed in Postman Query Params.

const VALID_DEPARTMENTS = [
  'engineering','engineering_tech','product','management',
  'hr','qa','design','sales','finance',
];

const VALID_SORT_COLS = [
  'emp_name','email','mobile','department','status','created_at','updated_at',
];

/**
 * Builds { sql, params, page, pageSize } for GET /users
 */
const buildListQuery = (query = {}) => {
  const conditions = [];
  const params     = [];

  // ── Search across emp_name, email, mobile ──────────────────────────────────
  if (query.search && String(query.search).trim()) {
    const q = `%${String(query.search).trim()}%`;
    conditions.push('(emp_name LIKE ? OR email LIKE ? OR mobile LIKE ?)');
    params.push(q, q, q);
  }

  // ── Status — plain 0 or 1 ─────────────────────────────────────────────────
  if (query.status !== undefined && query.status !== '' && query.status !== 'all') {
    conditions.push('status = ?');
    params.push(Number(query.status));
  }

  // ── Department ─────────────────────────────────────────────────────────────
  if (query.department && String(query.department).trim()) {
    conditions.push('department = ?');
    params.push(String(query.department).trim());
  }

  // ── Role — JSON array contains ─────────────────────────────────────────────
  // TiDB/MySQL: JSON_CONTAINS(role, JSON_QUOTE(?))
  if (query.role && String(query.role).trim()) {
    conditions.push('JSON_CONTAINS(role, JSON_QUOTE(?))');
    params.push(String(query.role).trim());
  }

  const whereClause = conditions.length > 0
    ? `WHERE ${conditions.join(' AND ')}`
    : '';

  // ── Sort ───────────────────────────────────────────────────────────────────
  const sortCol = VALID_SORT_COLS.includes(query.sort) ? query.sort : 'created_at';
  const sortDir = query.order === 'asc' ? 'ASC' : 'DESC';

  // ── Pagination ─────────────────────────────────────────────────────────────
  const page     = Math.max(1, parseInt(query.page  || '1',  10));
  const pageSize = Math.min(100, Math.max(1, parseInt(query.limit || '20', 10)));
  const offset   = (page - 1) * pageSize;

  const dataSql  = `SELECT * FROM users ${whereClause} ORDER BY ${sortCol} ${sortDir} LIMIT ? OFFSET ?`;
  const countSql = `SELECT COUNT(*) AS total FROM users ${whereClause}`;

  return {
    dataSql,
    countSql,
    dataParams:  [...params, pageSize, offset],
    countParams: [...params],
    page,
    pageSize,
  };
};

/**
 * Validates and sanitizes POST/PUT request body.
 * Returns { payload, errors }
 */
const sanitizeUserPayload = (body = {}) => {
  const errors = [];
  const p      = {};

  // emp_name — required
  if (!body.emp_name || String(body.emp_name).trim().length < 2) {
    errors.push('emp_name is required (min 2 characters)');
  } else {
    p.emp_name = String(body.emp_name).trim();
  }

  // neek_name — optional
  p.neek_name = body.neek_name ? String(body.neek_name).trim() : null;

  // mobile — required
  if (!body.mobile || String(body.mobile).trim().length < 7) {
    errors.push('mobile is required (min 7 characters)');
  } else {
    p.mobile = String(body.mobile).trim();
  }

  // email — required, valid format
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!body.email || !emailRe.test(String(body.email).trim())) {
    errors.push('email is required and must be a valid email address');
  } else {
    p.email = String(body.email).toLowerCase().trim();
  }

  // address — optional
  p.address = body.address ? String(body.address).trim() : null;

  // role — required, must be array
  const roleVal = body.role;
  if (!roleVal || (Array.isArray(roleVal) && roleVal.length === 0)) {
    errors.push('role is required — send as JSON array e.g. ["admin"]');
  } else {
    p.role = JSON.stringify(Array.isArray(roleVal) ? roleVal : [roleVal]);
  }

  // department — required, enum
  if (!body.department || !VALID_DEPARTMENTS.includes(String(body.department).trim())) {
    errors.push(`department is required. Valid: ${VALID_DEPARTMENTS.join(', ')}`);
  } else {
    p.department = String(body.department).trim();
  }

  // status — required, 0 or 1
  if (body.status === undefined || (Number(body.status) !== 0 && Number(body.status) !== 1)) {
    errors.push('status is required — send 0 (Inactive) or 1 (Active)');
  } else {
    p.status = Number(body.status);
  }

  // marital_status — optional
  const validMarital = ['single','married','divorced','widowed'];
  if (body.marital_status && !validMarital.includes(String(body.marital_status).trim())) {
    errors.push(`marital_status must be one of: ${validMarital.join(', ')}`);
  } else {
    p.marital_status = body.marital_status ? String(body.marital_status).trim() : null;
  }

  // dob — optional, must be past date
  if (body.dob) {
    const d = new Date(body.dob);
    if (isNaN(d.getTime())) {
      errors.push('dob must be YYYY-MM-DD format');
    } else if (d >= new Date()) {
      errors.push('dob must be in the past');
    } else {
      p.dob = body.dob;
    }
  } else {
    p.dob = null;
  }

  // doa — optional, must not be future, must be >= dob
  if (body.doa) {
    const d = new Date(body.doa);
    if (isNaN(d.getTime())) {
      errors.push('doa must be YYYY-MM-DD format');
    } else if (d > new Date()) {
      errors.push('doa cannot be in the future');
    } else if (p.dob && d < new Date(p.dob)) {
      errors.push('doa must be on or after dob');
    } else {
      p.doa = body.doa;
    }
  } else {
    p.doa = null;
  }

  // Never allow system fields from client
  delete p.id;
  delete p.created_at;
  delete p.updated_at;

  return { payload: p, errors };
};

module.exports = { buildListQuery, sanitizeUserPayload };
