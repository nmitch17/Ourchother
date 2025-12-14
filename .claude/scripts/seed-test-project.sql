-- Seed test project for E2E testing
-- This creates a test project with client tasks of various types

-- Insert test client (if not exists)
INSERT INTO clients (id, name, email, company)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'Test Client',
  'test@example.com',
  'Test Company'
)
ON CONFLICT (id) DO NOTHING;

-- Insert test project
INSERT INTO projects (
  id,
  name,
  slug,
  client_id,
  status,
  project_value,
  password_hash
)
VALUES (
  '00000000-0000-0000-0000-000000000002',
  'Test E2E Project',
  'test-e2e-project',
  '00000000-0000-0000-0000-000000000001',
  'in-progress',
  5000,
  '$2a$10$dummyhashforpassword12345' -- password: test123
)
ON CONFLICT (id) DO UPDATE
SET name = EXCLUDED.name,
    slug = EXCLUDED.slug;

-- Insert test milestone
INSERT INTO milestones (id, project_id, name, sort_order, status)
VALUES (
  '00000000-0000-0000-0000-000000000003',
  '00000000-0000-0000-0000-000000000002',
  'Discovery',
  0,
  'in-progress'
)
ON CONFLICT (id) DO NOTHING;

-- Insert pending client tasks
INSERT INTO client_tasks (
  id,
  project_id,
  title,
  description,
  task_type,
  priority,
  status,
  sort_order
)
VALUES
  -- Budget task
  (
    '00000000-0000-0000-0000-000000000010',
    '00000000-0000-0000-0000-000000000002',
    'Select Your Budget',
    'Help us understand your project scope by selecting your budget range.',
    'budget',
    'high',
    'pending',
    0
  ),
  -- Client Info task
  (
    '00000000-0000-0000-0000-000000000011',
    '00000000-0000-0000-0000-000000000002',
    'Your Contact Information',
    'Please provide your contact details so we can reach you.',
    'client_info',
    'high',
    'pending',
    1
  ),
  -- Links task
  (
    '00000000-0000-0000-0000-000000000012',
    '00000000-0000-0000-0000-000000000002',
    'Inspiration Links',
    'Share any websites or designs that inspire you for this project.',
    'links',
    'medium',
    'pending',
    2
  ),
  -- Blank task
  (
    '00000000-0000-0000-0000-000000000013',
    '00000000-0000-0000-0000-000000000002',
    'Project Goals',
    'Please describe your main goals for this project.',
    'blank',
    'medium',
    'pending',
    3
  )
ON CONFLICT (id) DO UPDATE
SET task_type = EXCLUDED.task_type,
    title = EXCLUDED.title;

-- Insert completed client task
INSERT INTO client_tasks (
  id,
  project_id,
  title,
  description,
  task_type,
  priority,
  status,
  sort_order,
  response_data,
  completed_at
)
VALUES (
  '00000000-0000-0000-0000-000000000014',
  '00000000-0000-0000-0000-000000000002',
  'URL Submission',
  'Share your current website URL if you have one.',
  'url',
  'low',
  'completed',
  4,
  '{"url": "https://example.com"}'::jsonb,
  NOW() - INTERVAL '1 day'
)
ON CONFLICT (id) DO UPDATE
SET status = 'completed',
    response_data = EXCLUDED.response_data;
