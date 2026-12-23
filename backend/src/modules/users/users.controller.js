import crypto from "crypto";
import bcrypt from "bcryptjs";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { usersModel } from "./users.model.js";

const ALLOWED_ROLES = ["employee", "manager", "director", "finance", "cfo", "admin"];

function generateTemporaryPassword() {
  const random = crypto.randomBytes(6).toString("base64url").slice(0, 8);
  return `Fc@${random}9`;
}

export const listUsers = asyncHandler(async (req, res) => {
  const data = await usersModel.listByCompany(req.user.companyId);
  res.json({ success: true, users: data.rows });
});

export const createUser = asyncHandler(async (req, res) => {
  const { name, email, role = "employee", department = null, manager_id = null, password } =
    req.body || {};

  if (!name || !String(name).trim()) {
    return res.status(400).json({ success: false, error: "Full name is required" });
  }
  if (!email || !String(email).includes("@")) {
    return res.status(400).json({ success: false, error: "A valid email address is required" });
  }

  const normalizedRole = String(role).toLowerCase();
  if (!ALLOWED_ROLES.includes(normalizedRole)) {
    return res.status(400).json({ success: false, error: `Invalid role: ${role}` });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const existing = await usersModel.findByEmail(normalizedEmail);
  if (existing) {
    return res
      .status(409)
      .json({ success: false, error: "A user with this email already exists" });
  }

  if (manager_id) {
    const manager = await usersModel.findByIdInCompany(manager_id, req.user.companyId);
    if (!manager) {
      return res
        .status(400)
        .json({ success: false, error: "Selected reporting manager not found in your company" });
    }
  }

  const rawPassword =
    password && String(password).trim().length >= 6
      ? String(password).trim()
      : generateTemporaryPassword();
  const passwordHash = await bcrypt.hash(rawPassword, 10);

  const created = await usersModel.createUser({
    companyId: req.user.companyId,
    name: String(name).trim(),
    email: normalizedEmail,
    passwordHash,
    role: normalizedRole,
    department: department ? String(department).trim() : null,
    managerId: manager_id || null,
  });

  res.status(201).json({
    success: true,
    user: created,
    temporaryPassword: password ? undefined : rawPassword,
  });
});

export const updateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, email, password, role, department, manager_id, is_active } = req.body || {};

  const target = await usersModel.findByIdInCompany(id, req.user.companyId);
  if (!target) {
    return res.status(404).json({ success: false, error: "User not found" });
  }

  let normalizedEmail;
  if (email !== undefined) {
    normalizedEmail = String(email).trim().toLowerCase();
    if (!normalizedEmail || !normalizedEmail.includes("@")) {
      return res.status(400).json({ success: false, error: "A valid email address is required" });
    }
    if (normalizedEmail !== String(target.email).toLowerCase()) {
      const existing = await usersModel.findByEmail(normalizedEmail);
      if (existing && existing.id !== id) {
        return res
          .status(409)
          .json({ success: false, error: "A user with this email already exists" });
      }
    }
  }

  let normalizedRole;
  if (role !== undefined) {
    normalizedRole = String(role).toLowerCase();
    if (!ALLOWED_ROLES.includes(normalizedRole)) {
      return res.status(400).json({ success: false, error: `Invalid role: ${role}` });
    }
    if (id === req.user.userId && normalizedRole !== "admin") {
      return res
        .status(400)
        .json({ success: false, error: "You cannot demote your own admin account" });
    }
  }

  if (is_active === false && id === req.user.userId) {
    return res
      .status(400)
      .json({ success: false, error: "You cannot deactivate your own account" });
  }

  if (manager_id !== undefined && manager_id) {
    if (manager_id === id) {
      return res
        .status(400)
        .json({ success: false, error: "A user cannot be their own reporting manager" });
    }
    const manager = await usersModel.findByIdInCompany(manager_id, req.user.companyId);
    if (!manager) {
      return res
        .status(400)
        .json({ success: false, error: "Selected reporting manager not found in your company" });
    }
  }

  let passwordHash;
  if (password !== undefined && String(password).trim() !== "") {
    if (String(password).trim().length < 6) {
      return res
        .status(400)
        .json({ success: false, error: "Password must be at least 6 characters" });
    }
    passwordHash = await bcrypt.hash(String(password).trim(), 10);
  }

  const updated = await usersModel.updateUser(id, req.user.companyId, {
    name: name !== undefined ? String(name).trim() : undefined,
    email: normalizedEmail,
    passwordHash,
    role: normalizedRole,
    department: department !== undefined ? (department ? String(department).trim() : null) : undefined,
    managerId: manager_id !== undefined ? manager_id || null : undefined,
    isActive: typeof is_active === "boolean" ? is_active : undefined,
  });

  res.json({ success: true, user: updated });
});

export const switchRole = asyncHandler(async (req, res) => {
  const { role } = req.body || {};
  const { id } = req.params;
  const normalizedRole = String(role || "").toLowerCase();

  if (!ALLOWED_ROLES.includes(normalizedRole)) {
    return res.status(400).json({ success: false, error: `Invalid role: ${role}` });
  }
  if (id === req.user.userId && normalizedRole !== "admin") {
    return res
      .status(400)
      .json({ success: false, error: "You cannot demote your own admin account" });
  }

  const updated = await usersModel.updateRole(normalizedRole, id, req.user.companyId);
  if (!updated) {
    return res.status(404).json({ success: false, error: "User not found" });
  }
  res.json({ success: true, user: updated });
});
