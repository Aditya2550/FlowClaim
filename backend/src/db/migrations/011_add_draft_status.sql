-- 011_add_draft_status.sql
-- Adds 'draft' to expense_status enum and is_archived to approval_steps for clean resubmit audit trails.

ALTER TYPE expense_status ADD VALUE IF NOT EXISTS 'draft';

ALTER TABLE approval_steps
  ADD COLUMN IF NOT EXISTS is_archived BOOLEAN NOT NULL DEFAULT FALSE;

