-- ============================================
-- TASK BLOCKS MIGRATION
-- Transform client tasks into structured task blocks
-- ============================================

-- ============================================
-- 1. TASK TYPE ENUM
-- ============================================
CREATE TYPE client_task_type AS ENUM (
  'blank', 'url', 'budget', 'client_info', 'project_info',
  'inspiration', 'brand_assets', 'links', 'credentials',
  'contract', 'social_media', 'team_contacts', 'document_review'
);

-- ============================================
-- 2. MODIFY CLIENT_TASKS TABLE
-- ============================================
ALTER TABLE client_tasks
  ADD COLUMN task_type client_task_type NOT NULL DEFAULT 'blank',
  ADD COLUMN task_config jsonb DEFAULT '{}'::jsonb,
  ADD COLUMN response_data jsonb DEFAULT null,
  ADD COLUMN synced_at timestamptz DEFAULT null,
  ADD COLUMN sort_order int NOT NULL DEFAULT 0;

CREATE INDEX idx_client_tasks_type ON client_tasks(task_type);
CREATE INDEX idx_client_tasks_sort ON client_tasks(project_id, sort_order);

-- ============================================
-- 3. NOTIFICATION TYPE ENUM & TABLE
-- ============================================
CREATE TYPE notification_type AS ENUM (
  'task_completed', 'discovery_submitted', 'onboarding_submitted', 'task_blocked'
);

CREATE TABLE admin_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type notification_type NOT NULL,
  title text NOT NULL,
  description text,
  source_type text NOT NULL,
  source_id uuid NOT NULL,
  project_id uuid REFERENCES projects(id) ON DELETE SET NULL,
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX idx_notifications_unread ON admin_notifications(is_read) WHERE is_read = false;
CREATE INDEX idx_notifications_project ON admin_notifications(project_id);
CREATE INDEX idx_notifications_created ON admin_notifications(created_at DESC);

-- ============================================
-- 4. DISCOVERY FORMS TABLES
-- ============================================
CREATE TYPE discovery_status AS ENUM ('pending', 'reviewed', 'converted');

CREATE TABLE discovery_forms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  description text,
  tasks jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX idx_discovery_forms_slug ON discovery_forms(slug);
CREATE INDEX idx_discovery_forms_active ON discovery_forms(is_active) WHERE is_active = true;

CREATE TABLE discovery_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  form_id uuid NOT NULL REFERENCES discovery_forms(id) ON DELETE RESTRICT,
  project_id uuid REFERENCES projects(id) ON DELETE SET NULL,
  responses jsonb NOT NULL DEFAULT '{}'::jsonb,
  files jsonb DEFAULT '[]'::jsonb,
  status discovery_status NOT NULL DEFAULT 'pending',
  submitted_at timestamptz DEFAULT now()
);

CREATE INDEX idx_discovery_submissions_form ON discovery_submissions(form_id);
CREATE INDEX idx_discovery_submissions_status ON discovery_submissions(status);
CREATE INDEX idx_discovery_submissions_project ON discovery_submissions(project_id);
