-- 012_add_policy_and_duplicate_checks.sql
-- Adds company policy_config and expense policy_flags / duplicate_of / risk_level columns.

ALTER TABLE companies
  ADD COLUMN IF NOT EXISTS policy_config JSONB NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE expenses
  ADD COLUMN IF NOT EXISTS policy_flags JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS duplicate_of UUID REFERENCES expenses(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS risk_level VARCHAR(10);

