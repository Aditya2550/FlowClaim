-- 009_add_users_department.sql
-- Adds optional department column to users for Admin Team & Department Management.

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS department TEXT;

