import { query } from "../../config/db.js";

let departmentEnsured = false;

async function ensureDepartmentColumn() {
  if (departmentEnsured) return;
  await query("ALTER TABLE users ADD COLUMN IF NOT EXISTS department TEXT");
  departmentEnsured = true;
}

export const usersModel = {
  async listByCompany(companyId) {
    await ensureDepartmentColumn();
    return query(
      `SELECT
         u.id,
         u.company_id,
         u.name,
         u.email,
         u.role,
         u.department,
         u.manager_id,
         m.name AS manager_name,
         COALESCE(u.is_active, TRUE) AS is_active,
         u.created_at,
         (SELECT COUNT(*)::int FROM expenses e WHERE e.user_id = u.id) AS expense_count
       FROM users u
       LEFT JOIN users m ON m.id = u.manager_id
       WHERE u.company_id = $1
       ORDER BY u.is_active DESC, u.created_at ASC`,
      [companyId],
    );
  },

  async findByIdInCompany(id, companyId) {
    await ensureDepartmentColumn();
    const res = await query(
      `SELECT id, company_id, name, email, role, department, manager_id, COALESCE(is_active, TRUE) AS is_active
       FROM users
       WHERE id = $1 AND company_id = $2`,
      [id, companyId],
    );
    return res.rows[0] || null;
  },

  async findByEmail(email) {
    const res = await query(
      "SELECT id, email FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1",
      [email],
    );
    return res.rows[0] || null;
  },

  async createUser({
    companyId,
    name,
    email,
    passwordHash,
    role,
    department = null,
    managerId = null,
  }) {
    await ensureDepartmentColumn();
    const res = await query(
      `INSERT INTO users (company_id, name, email, password_hash, role, department, manager_id, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, TRUE)
       RETURNING id, company_id, name, email, role, department, manager_id, is_active, created_at`,
      [companyId, name, email, passwordHash, role, department || null, managerId || null],
    );
    return res.rows[0];
  },

  async updateUser(id, companyId, { name, email, passwordHash, role, department, managerId, isActive }) {
    await ensureDepartmentColumn();
    const res = await query(
      `UPDATE users
       SET
         name = COALESCE($3, name),
         email = COALESCE($4, email),
         password_hash = COALESCE($5, password_hash),
         role = COALESCE($6, role),
         department = CASE WHEN $7::boolean THEN $8 ELSE department END,
         manager_id = CASE WHEN $9::boolean THEN $10::uuid ELSE manager_id END,
         is_active = COALESCE($11, is_active)
       WHERE id = $1 AND company_id = $2
       RETURNING id, company_id, name, email, role, department, manager_id, is_active, created_at`,
      [
        id,
        companyId,
        name ?? null,
        email ?? null,
        passwordHash ?? null,
        role ?? null,
        department !== undefined,
        department || null,
        managerId !== undefined,
        managerId || null,
        typeof isActive === "boolean" ? isActive : null,
      ],
    );
    return res.rows[0] || null;
  },

  async updateRole(role, id, companyId) {
    await ensureDepartmentColumn();
    const res = await query(
      `UPDATE users
       SET role = $1
       WHERE id = $2 AND company_id = $3
       RETURNING id, company_id, name, email, role, department, manager_id, is_active, created_at`,
      [role, id, companyId],
    );
    return res.rows[0] || null;
  },
};
