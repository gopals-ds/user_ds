# UserMaster — ALL cURLs for Postman (PostgREST / SupabREST)

Base URL of every request:

```
https://vsialuckrpgselbnwoen.supabase.co/rest/v1/users
```

Every request needs these headers (Postman → Headers tab):

| Header        | Value                                  |
|---------------|----------------------------------------|
| apikey        | <YOUR_SUPABASE_SECRET_KEY> |
| Authorization | Bearer <YOUR_SUPABASE_SECRET_KEY> |
| Content-Type  | application/json                       |
| Prefer        | return=representation                   |

## Why the PGRST100 error happens

PostgREST reads the **Value** of a filter Key as `<operator>.<value>`.

- `status` = `1`        → PostgREST tries to parse `1` as an operator → **PGRST100 "unexpected \"1\" expecting operator (eq, gt, ...)"**
- `status` = `eq.1`     → works (status equals 1)
- `email`   = `a@b.c`    → same parse error
- `email`   = `eq.a@b.c` → works

So the rule is: **every filter Key's Value must start with an operator prefix** (`eq.`, `ilike.`, `gte.`, …). Only `select`, `order`, `limit`, `offset` and `or`/`and` are special and never take `eq.`.

## Postman Query Params — complete Key / Value table

| Key (column)    | Correct Value format                     | Example Value                                  |
|-----------------|------------------------------------------|------------------------------------------------|
| select          | comma-separated column list (NO eq.)    | `id,emp_name,email,role,department,status,created_at` |
| status          | `eq.0` or `eq.1` (column only holds 0/1)  | `eq.1`                                         |
| department      | `eq.<value>`                             | `eq.hr`                                        |
| marital_status  | `eq.<value>`                             | `eq.single`                                     |
| email           | `eq.<value>` or `ilike.*<part>*`         | `eq.name@company.com` / `ilike.*gmail*`         |
| mobile          | `eq.<value>` or `ilike.*<part>*`         | `ilike.*98765*`                                 |
| emp_name        | `eq.<value>` or `ilike.*<part>*`         | `ilike.*john*`                                  |
| neek_name       | `eq.<value>` or `ilike.*<part>*`         | `ilike.*jo*`                                    |
| address         | `ilike.*<part>*`                         | `ilike.*street*`                                |
| role (text[])   | `cs.{<value>}` (array contains)          | `cs.{admin}`                                    |
| id              | `eq.<id>` or `in.(1,2,3)`                | `eq.5`                                          |
| dob             | `eq.YYYY-MM-DD`, `gte.`, `lte.`          | `gte.1990-01-01`                                |
| doa             | `eq.YYYY-MM-DD`, `gte.`, `lte.`          | `lte.2020-12-31`                                |
| created_at      | `gte.` / `lte.` ISO timestamp            | `gte.2024-01-01T00:00:00Z`                      |
| or              | `(col.ilike.*q*,col.ilike.*q*)` — no eq. | `(emp_name.ilike.*john*,email.ilike.*john*)`    |
| order           | `column.asc` / `column.desc` — no eq.    | `created_at.desc`                               |
| limit           | plain number — no eq.                    | `20`                                           |
| offset          | plain number — no eq.                    | `20`                                           |

Combining filters = just add more rows; PostgREST ANDs them:
`status=eq.1` + `department=eq.hr` → active users in HR.

Operator reference (all valid prefixes): `eq.`, `neq.`, `gt.`, `gte.`, `lt.`, `lte.`, `like.`, `ilike.`, `is.`, `in.`, `cs.`, `cd.`, `ov.`, `sl.`, `sr.`, `adj.`, and any of them with `not.` in front (e.g. `not.eq.1`).

---

## 1) LIST — all users

```bash
curl -G "https://vsialuckrpgselbnwoen.supabase.co/rest/v1/users" \
  -H "apikey: <YOUR_SUPABASE_SECRET_KEY>" \
  -H "Authorization: Bearer <YOUR_SUPABASE_SECRET_KEY>" \
  -H "Prefer: count=exact"
```

Query Params for this request:

| Key     | Value                                                                                                     |
|---------|-----------------------------------------------------------------------------------------------------------|
| select  | id,emp_name,neek_name,mobile,email,address,role,department,created_at,updated_at,status,marital_status,dob,doa |
| order   | created_at.desc                                                                                            |

## 2) LIST — paginated (page size 20)

```bash
curl -G "https://vsialuckrpgselbnwoen.supabase.co/rest/v1/users" \
  -H "apikey: <YOUR_SUPABASE_SECRET_KEY>" \
  -H "Authorization: Bearer <YOUR_SUPABASE_SECRET_KEY>" \
  -H "Prefer: count=exact" \
  -H "Range: 0-19" \
  -H "Range-Unit: items" \
  --data-urlencode "select=id,emp_name,email,role,status" \
  --data-urlencode "order=created_at.desc"
```

(Page 2 → `-H "Range: 20-39"`, page 3 → `Range: 40-59`, …)

## 3) LIST — search box (frontend "search" equivalent)

```bash
curl -G "https://vsialuckrpgselbnwoen.supabase.co/rest/v1/users" \
  -H "apikey: <YOUR_SUPABASE_SECRET_KEY>" \
  -H "Authorization: Bearer <YOUR_SUPABASE_SECRET_KEY>" \
  --data-urlencode "select=id,emp_name,neek_name,mobile,email,address,role,department,created_at,updated_at,status,marital_status,dob,doa" \
  --data-urlencode "or=(emp_name.ilike.*john*,email.ilike.*john*,mobile.ilike.*john*)" \
  --data-urlencode "order=created_at.desc"
```

Replace `john` with any search text. Query Params rows:

| Key | Value |
|-----|-------|
| select | id,emp_name,neek_name,mobile,email,address,role,department,created_at,updated_at,status,marital_status,dob,doa |
| or | (emp_name.ilike.*john*,email.ilike.*john*,mobile.ilike.*john*) |
| order | created_at.desc |

## 4) FILTER — status

```bash
curl -G "https://vsialuckrpgselbnwoen.supabase.co/rest/v1/users" \
  -H "apikey: <YOUR_SUPABASE_SECRET_KEY>" \
  -H "Authorization: Bearer <YOUR_SUPABASE_SECRET_KEY>" \
  --data-urlencode "select=*" \
  --data-urlencode "status=eq.1"
```

| Key    | Value |
|--------|-------|
| select | *     |
| status | eq.1  |

`eq.0` = inactive. Status only stores 0 or 1, so `eq.10` returns an empty array (not an error).

## 5) FILTER — department

```bash
curl -G "https://vsialuckrpgselbnwoen.supabase.co/rest/v1/users" \
  -H "apikey: <YOUR_SUPABASE_SECRET_KEY>" \
  -H "Authorization: Bearer <YOUR_SUPABASE_SECRET_KEY>" \
  --data-urlencode "select=*" \
  --data-urlencode "department=eq.hr"
```

Valid department values (must match stored data): engineering, engineering_tech, product, management, hr, qa, design, sales, finance.

## 6) FILTER — role (array column → cs.)

```bash
curl -G "https://vsialuckrpgselbnwoen.supabase.co/rest/v1/users" \
  -H "apikey: <YOUR_SUPABASE_SECRET_KEY>" \
  -H "Authorization: Bearer <YOUR_SUPABASE_SECRET_KEY>" \
  --data-urlencode "select=*" \
  --data-urlencode "role=cs.{admin}"
```

| Key  | Value       |
|------|-------------|
| role | cs.{admin}  |

Other role values: mobile_dev, mobile_developer, product_manager, manager, qa_lead, qa_tester, hr_executive, lead_mobile_dev, release_manager.

## 7) FILTER — email

```bash
curl -G "https://vsialuckrpgselbnwoen.supabase.co/rest/v1/users" \
  -H "apikey: <YOUR_SUPABASE_SECRET_KEY>" \
  -H "Authorization: Bearer <YOUR_SUPABASE_SECRET_KEY>" \
  --data-urlencode "select=*" \
  --data-urlencode "email=eq.name@company.com"
```

Partial match variant: `email=ilike.*gmail*`.

## 8) FILTER — mobile / emp_name / neek_name / address (text search)

```bash
curl -G "https://vsialuckrpgselbnwoen.supabase.co/rest/v1/users" \
  -H "apikey: <YOUR_SUPABASE_SECRET_KEY>" \
  -H "Authorization: Bearer <YOUR_SUPABASE_SECRET_KEY>" \
  --data-urlencode "select=*" \
  --data-urlencode "mobile=ilike.*98765*" \
  --data-urlencode "emp_name=ilike.*john*"
```

Swap Keys freely: `neek_name`, `address`, `email` all accept `ilike.*text*` or `eq.exact`.

## 9) FILTER — marital_status / dob / doa / created_at

```bash
curl -G "https://vsialuckrpgselbnwoen.supabase.co/rest/v1/users" \
  -H "apikey: <YOUR_SUPABASE_SECRET_KEY>" \
  -H "Authorization: Bearer <YOUR_SUPABASE_SECRET_KEY>" \
  --data-urlencode "select=*" \
  --data-urlencode "marital_status=eq.single" \
  --data-urlencode "dob=gte.1990-01-01" \
  --data-urlencode "dob=lte.1995-12-31" \
  --data-urlencode "doa=eq.2020-05-10" \
  --data-urlencode "created_at=gte.2024-01-01T00:00:00Z"
```

marital_status values: single, married, divorced, widowed.

## 10) FILTER — id (single or several)

```bash
curl -G "https://vsialuckrpgselbnwoen.supabase.co/rest/v1/users" \
  -H "apikey: <YOUR_SUPABASE_SECRET_KEY>" \
  -H "Authorization: Bearer <YOUR_SUPABASE_SECRET_KEY>" \
  --data-urlencode "select=*" \
  --data-urlencode "id=eq.5"
```

Several ids at once: `id=in.(5,6,7)`.

## 11) GET ONE RECORD by id (single object response)

```bash
curl -G "https://vsialuckrpgselbnwoen.supabase.co/rest/v1/users" \
  -H "apikey: <YOUR_SUPABASE_SECRET_KEY>" \
  -H "Authorization: Bearer <YOUR_SUPABASE_SECRET_KEY>" \
  -H "Accept: application/vnd.pgrst.object+json" \
  --data-urlencode "select=*" \
  --data-urlencode "id=eq.5"
```

## 12) CREATE (POST)

```bash
curl -X POST "https://vsialuckrpgselbnwoen.supabase.co/rest/v1/users" \
  -H "apikey: <YOUR_SUPABASE_SECRET_KEY>" \
  -H "Authorization: Bearer <YOUR_SUPABASE_SECRET_KEY>" \
  -H "Content-Type: application/json" \
  -H "Prefer: return=representation" \
  -d '{
    "emp_name": "John Doe",
    "neek_name": "Johnny",
    "mobile": "+91 98765 43210",
    "email": "john.doe@company.com",
    "address": "221B Baker Street",
    "role": ["admin", "manager"],
    "department": "engineering",
    "status": 1,
    "marital_status": "single",
    "dob": "1992-04-15",
    "doa": "2021-06-01"
  }'
```

No Query Params on POST. `role` must be a JSON array. `status` must be 0 or 1 (number). Dates are `YYYY-MM-DD`. Optional fields can be `null`.

## 13) FULL UPDATE (PATCH with full body)

```bash
curl -X PATCH "https://vsialuckrpgselbnwoen.supabase.co/rest/v1/users?id=eq.5" \
  -H "apikey: <YOUR_SUPABASE_SECRET_KEY>" \
  -H "Authorization: Bearer <YOUR_SUPABASE_SECRET_KEY>" \
  -H "Content-Type: application/json" \
  -H "Prefer: return=representation" \
  -d '{
    "emp_name": "John D. Doe",
    "neek_name": "JD",
    "mobile": "+91 98765 43211",
    "email": "john.updated@company.com",
    "address": "New Address 42",
    "role": ["mobile_dev"],
    "department": "qa",
    "status": 1,
    "marital_status": "married",
    "dob": "1992-04-15",
    "doa": "2023-09-09"
  }'
```

Query Params row for this request (in Postman put it in the Params tab, not the URL): Key `id`, Value `eq.5`.

## 14) PARTIAL UPDATE — status toggle

```bash
curl -X PATCH "https://vsialuckrpgselbnwoen.supabase.co/rest/v1/users?id=eq.5" \
  -H "apikey: <YOUR_SUPABASE_SECRET_KEY>" \
  -H "Authorization: Bearer <YOUR_SUPABASE_SECRET_KEY>" \
  -H "Content-Type: application/json" \
  -H "Prefer: return=representation" \
  -d '{ "status": 0 }'
```

## 15) DELETE

```bash
curl -X DELETE "https://vsialuckrpgselbnwoen.supabase.co/rest/v1/users?id=eq.5" \
  -H "apikey: <YOUR_SUPABASE_SECRET_KEY>" \
  -H "Authorization: Bearer <YOUR_SUPABASE_SECRET_KEY>" \
  -H "Prefer: return=representation"
```

---

## How to load these into Postman (no pre-request script needed)

1. Postman → Import → Raw text → paste one cURL block → Continue. Postman converts it into a ready request with headers and Query Params filled in.
2. Repeat for each cURL, then drag all requests into one collection ("UserMaster").
3. To change a filter, edit only the Query Params tab — keep the operator prefix in the Value (`eq.`, `ilike.*…*`, `cs.{…}`, `gte.`, …). Never send a plain Value for a column Key.

## Quick error decoder

| You typed in Value        | PostgREST reads     | Result                        | Fix                  |
|---------------------------|---------------------|-------------------------------|----------------------|
| `1`, `10`                 | operator expected   | PGRST100 unexpected "1"/"10" | `eq.1`               |
| `name@x.com`              | operator expected   | PGRST100 failed to parse      | `eq.name@x.com`      |
| `admin` (on role)         | operator expected   | PGRST100                      | `cs.{admin}`          |
| `created_at` (on order)   | valid order syntax  | OK but direction missing      | `created_at.desc`     |
| `eq.10` (on status)       | valid filter        | empty array (status is 0/1)   | use `eq.0` / `eq.1`   |
