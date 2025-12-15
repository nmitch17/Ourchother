-- Migration: Add project archival support
-- This migration adds the 'archived' status and archived_at timestamp to projects

-- Add archived_at column to projects table
ALTER TABLE projects ADD COLUMN IF NOT EXISTS archived_at TIMESTAMP WITH TIME ZONE;

-- Add 'archived' to project_status enum if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_enum
    WHERE enumlabel = 'archived'
    AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'project_status')
  ) THEN
    ALTER TYPE project_status ADD VALUE 'archived';
  END IF;
END $$;

-- Create index for efficient filtering of non-archived projects
CREATE INDEX IF NOT EXISTS idx_projects_archived_at ON projects(archived_at);
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);

-- Comment on new column
COMMENT ON COLUMN projects.archived_at IS 'Timestamp when the project was archived. NULL if not archived.';
