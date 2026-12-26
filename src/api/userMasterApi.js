// ─── USER MASTER — SUPABASE REST API SERVICE LAYER ───────────────────────────
//
// Blueprint Layer 5: UserMasterApi / Service Layer
//   GET  /users        → list + search + filter + pagination
//   GET  /users/:id    → single record (detail)
//   POST /users        → create
//   PUT  /users/:id    → full update (edit)
//   PATCH /users/:id   → partial update (status toggle)
//   DELETE /users/:id  → delete
//
// Supabase REST API — PostgREST under the hood.
// Table name: "users"  (matches the 13-field schema below)
//
// ─── SUPABASE CONFIG ─────────────────────────────────────────────────────────

// Real credentials live in src/config/secrets.js, which is git-ignored.
// Copy src/config/secrets.example.js → src/config/secrets.js and fill it in.
const { SUPABASE_URL, SUPABASE_KEY } = require('../config/secrets');
const TABLE         = 'users';

// PostgREST base  →  https://vsialuckrpgselbnwoen.supabase.co/rest/v1/users
const REST_BASE = `${SUPABASE_URL}/rest/v1/${TABLE}`;

// ─── SHARED HEADERS ──────────────────────────────────────────────────────────
// Supabase PostgREST requires apikey + Authorization on every request.
// "Prefer: return=representation" makes POST/PATCH/PUT return the saved row.

const _headers = (extra = {}) => ({
  'apikey':        SUPABASE_KEY,
  'Authorization': `Bearer ${SUPABASE_KEY}`,
  'Content-Type':  'application/json',
  'Prefer':        'return=representation',
  ...extra,
});

// ─── RESPONSE WRAPPERS ───────────────────────────────────────────────────────
const _ok  = (data, meta = {}) => ({ success: true,  data, ...meta });
const _err = (message, code = 400) => ({ success: false, message, code });

// ─── ERROR PARSER ─────────────────────────────────────────────────────────────
// Supabase returns  { code, details, hint, message }  on error.
const _parseError = async (res) => {
  try {
    const body = await res.json();
    // Duplicate key → 409
    if (body?.code === '23505') {
      const detail = body.details ?? '';
      if (detail.toLowerCase().includes('email'))  return _err('Email already exists', 409);
      if (detail.toLowerCase().includes('mobile')) return _err('Mobile number already exists', 409);
      return _err('A record with this value already exists', 409);
    }
    return _err(body?.message ?? `Request failed (${res.status})`, res.status);
  } catch (_) {
    return _err(`Request failed (${res.status})`, res.status);
  }
};

// ─── PAYLOAD MAPPERS ─────────────────────────────────────────────────────────
//
// Supabase stores:
//   role           → text[]          (PostgreSQL array)
//   status         → int2 / integer  (0 or 1)
//   dob / doa      → date            (YYYY-MM-DD or null)
//   created_at / updated_at → timestamptz  (server-managed)
//
// mapToApiPayload  — cleans the form values before sending to Supabase.
// mapFromApiRecord — normalises the row coming back from Supabase.

export const mapToApiPayload = (formValues) => {
  const p = { ...formValues };

  // Trim & lowercase
  if (p.emp_name) p.emp_name = p.emp_name.trim();
  if (p.email)    p.email    = p.email.toLowerCase().trim();
  if (p.mobile)   p.mobile   = p.mobile.trim();

  // Status must be integer 0 or 1
  p.status = (p.status === 1 || p.status === true) ? 1 : 0;

  // role must be a proper JS array (PostgREST sends it as text[])
  if (!Array.isArray(p.role)) {
    p.role = p.role ? [p.role] : [];
  }

  // Never let the client send system timestamps — Supabase manages these
  delete p.created_at;
  delete p.updated_at;

  // Null-out empty optional strings so Supabase stores NULL (not "")
  ['neek_name', 'address', 'marital_status', 'dob', 'doa'].forEach(key => {
    if (p[key] === '' || p[key] === undefined) p[key] = null;
  });

  return p;
};

export const mapFromApiRecord = (record) => {
  if (!record) return null;
  return {
    ...record,
    // Supabase may return status as string "1" from some clients — normalise
    status:         record.status === 1 || record.status === '1' ? 1 : 0,
    // role is text[] in PG, always ensure JS array
    role:           Array.isArray(record.role)
                      ? record.role
                      : record.role
                        ? String(record.role).replace(/[{}"]/g, '').split(',').filter(Boolean)
                        : [],
    neek_name:      record.neek_name      ?? null,
    address:        record.address        ?? null,
    dob:            record.dob            ?? null,
    doa:            record.doa            ?? null,
    marital_status: record.marital_status ?? null,
  };
};

// ─── BUILD QUERY STRING (PostgREST filter helpers) ────────────────────────────
//
// PostgREST filter syntax:
//   eq.value        — equals
//   ilike.*value*   — case-insensitive LIKE
//   cs.{val}        — array contains  (for text[])
//   range: Range header for pagination  (e.g. 0-19)
//
// Full docs: https://supabase.com/docs/guides/database/api

const _buildQuery = ({ search, status, department, role, page, pageSize }) => {
  const params = new URLSearchParams();

  // ── Columns to select (all 13 fields + id) ──
  params.append(
    'select',
    'id,emp_name,neek_name,mobile,email,address,role,department,' +
    'created_at,updated_at,status,marital_status,dob,doa',
  );

  // ── Search: PostgREST OR filter  emp_name ilike *q* OR email ilike *q* OR mobile ilike *q*
  // We use the   or=(col.ilike.%val%,col.ilike.%val%)  syntax.
  if (search && search.trim()) {
    const q = search.trim();
    params.append(
      'or',
      `(emp_name.ilike.*${q}*,email.ilike.*${q}*,mobile.ilike.*${q}*)`,
    );
  }

  // ── Status filter (0 | 1) ──
  if (status !== 'all' && status !== '' && status !== undefined) {
    params.append('status', `eq.${Number(status)}`);
  }

  // ── Department filter ──
  if (department) {
    params.append('department', `eq.${department}`);
  }

  // ── Role filter: cs (array contains) PostgREST syntax ──
  // e.g.  role=cs.{"admin"}
  if (role) {
    params.append('role', `cs.{"${role}"}`);
  }

  // ── Order: newest first ──
  params.append('order', 'created_at.desc');

  return params.toString();
};

// ════════════════════════════════════════════════════════════════════════════════
// GET /users  —  List + Search + Filter + Pagination
// ════════════════════════════════════════════════════════════════════════════════
//
// Supabase pagination uses the  Range  header:
//   Range: 0-19   →  first 20 rows
//   Range: 20-39  →  next 20 rows
// And responds with  Content-Range: 0-19/128  (128 = total count).
// We also send  "Prefer: count=exact"  so total count is always returned.

export const getUsers = async ({
  search    = '',
  status    = 'all',
  department = '',
  role      = '',
  page      = 1,
  pageSize  = 20,
} = {}) => {
  try {
    const query = _buildQuery({ search, status, department, role, page, pageSize });
    const url   = `${REST_BASE}?${query}`;

    // Range header: page 1 → 0-19 | page 2 → 20-39 | …
    const rangeStart = (page - 1) * pageSize;
    const rangeEnd   = rangeStart + pageSize - 1;

    const res = await fetch(url, {
      method:  'GET',
      headers: _headers({
        'Prefer': 'count=exact',          // tells PostgREST to include total count
        'Range':  `${rangeStart}-${rangeEnd}`,
        'Range-Unit': 'items',
      }),
    });

    // 206 Partial Content = paginated, 200 = all rows fit in one page
    if (res.status !== 200 && res.status !== 206) {
      return await _parseError(res);
    }

    const rows = await res.json();
    const data = Array.isArray(rows) ? rows.map(mapFromApiRecord) : [];

    // Parse  Content-Range: 0-19/128
    const contentRange = res.headers.get('content-range') ?? '';
    const total = (() => {
      const match = contentRange.match(/\/(\d+)$/);
      return match ? parseInt(match[1], 10) : data.length;
    })();

    return _ok(data, {
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    });

  } catch (e) {
    return _err(`Network error: ${e.message}`);
  }
};

// ════════════════════════════════════════════════════════════════════════════════
// GET /users/:id  —  Single record (Detail Screen)
// ════════════════════════════════════════════════════════════════════════════════
//
// PostgREST: filter by  id=eq.:id  and use  "Accept: application/vnd.pgrst.object+json"
// to receive a single JSON object instead of an array.

export const getUserById = async (id) => {
  try {
    const url = `${REST_BASE}?id=eq.${encodeURIComponent(id)}&select=*`;

    const res = await fetch(url, {
      method:  'GET',
      headers: _headers({
        'Accept': 'application/vnd.pgrst.object+json',  // return single object
      }),
    });

    if (res.status === 406 || res.status === 404) {
      return _err('User not found', 404);
    }

    if (!res.ok) return await _parseError(res);

    const record = await res.json();
    return _ok(mapFromApiRecord(record));

  } catch (e) {
    return _err(`Network error: ${e.message}`);
  }
};

// ════════════════════════════════════════════════════════════════════════════════
// POST /users  —  Create new user
// ════════════════════════════════════════════════════════════════════════════════
//
// "Prefer: return=representation" in _headers() makes Supabase return
// the newly inserted row (with server-generated id, created_at, updated_at).

export const createUser = async (formValues) => {
  try {
    const payload = mapToApiPayload(formValues);

    const res = await fetch(REST_BASE, {
      method:  'POST',
      headers: _headers(),
      body:    JSON.stringify(payload),
    });

    if (!res.ok) return await _parseError(res);

    // "Prefer: return=representation" → array with one element
    const rows = await res.json();
    const created = Array.isArray(rows) ? rows[0] : rows;
    return _ok(mapFromApiRecord(created));

  } catch (e) {
    return _err(`Network error: ${e.message}`);
  }
};

// ════════════════════════════════════════════════════════════════════════════════
// PUT /users/:id  —  Full update (Edit Form Screen)
// ════════════════════════════════════════════════════════════════════════════════
//
// PostgREST uses PATCH for partial updates and there's no native PUT-replace,
// so we send PATCH with the full payload (same effect for our use case).
// Filter: ?id=eq.:id

export const updateUser = async (id, formValues) => {
  try {
    const payload = mapToApiPayload(formValues);
    const url     = `${REST_BASE}?id=eq.${encodeURIComponent(id)}`;

    const res = await fetch(url, {
      method:  'PATCH',
      headers: _headers(),
      body:    JSON.stringify(payload),
    });

    if (!res.ok) return await _parseError(res);

    const rows    = await res.json();
    const updated = Array.isArray(rows) ? rows[0] : rows;
    return _ok(mapFromApiRecord(updated));

  } catch (e) {
    return _err(`Network error: ${e.message}`);
  }
};

// ════════════════════════════════════════════════════════════════════════════════
// PATCH /users/:id  —  Partial update  (e.g. status 0 ↔ 1 toggle)
// ════════════════════════════════════════════════════════════════════════════════
//
// Called with only the changed fields — { status: 0 } or { department: 'hr' } etc.

export const patchUser = async (id, partial) => {
  try {
    const url = `${REST_BASE}?id=eq.${encodeURIComponent(id)}`;

    // Never allow timestamps to be patched from client
    const safe = { ...partial };
    delete safe.id;
    delete safe.created_at;
    delete safe.updated_at;

    const res = await fetch(url, {
      method:  'PATCH',
      headers: _headers(),
      body:    JSON.stringify(safe),
    });

    if (!res.ok) return await _parseError(res);

    const rows    = await res.json();
    const patched = Array.isArray(rows) ? rows[0] : rows;
    return _ok(mapFromApiRecord(patched));

  } catch (e) {
    return _err(`Network error: ${e.message}`);
  }
};

// ════════════════════════════════════════════════════════════════════════════════
// DELETE /users/:id  —  Delete (with confirmation in Detail Screen)
// ════════════════════════════════════════════════════════════════════════════════
//
// PostgREST DELETE with  ?id=eq.:id  removes exactly one row.
// "Prefer: return=representation" returns the deleted row for confirmation.

export const deleteUser = async (id) => {
  try {
    const url = `${REST_BASE}?id=eq.${encodeURIComponent(id)}`;

    const res = await fetch(url, {
      method:  'DELETE',
      headers: _headers(),
    });

    // 200 (with body) or 204 (no body) are both success for DELETE
    if (res.status === 200 || res.status === 204) {
      return _ok({ id });
    }

    return await _parseError(res);

  } catch (e) {
    return _err(`Network error: ${e.message}`);
  }
};
