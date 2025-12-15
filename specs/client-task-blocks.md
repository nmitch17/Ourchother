# Task Blocks: Reimagined Client Onboarding System

> **Status:** Spec Complete
> **Created:** December 13, 2024

## Overview

Transform client tasks into structured "task blocks" that serve as the primary client onboarding mechanism. When clients receive their project dashboard, they complete task blocks to provide needed information, which auto-syncs to the database and appears in a project overview section.

### Key Concepts

- **Task Blocks**: Typed task templates (Budget, Client Info, Brand Assets, etc.) that replace generic client tasks
- **Auto-Sync**: When clients complete certain task types, data automatically updates the relevant database tables
- **Project Overview**: A new section that displays completed task data, growing as clients submit information
- **Discovery Forms**: Standalone pre-consultation forms using the same task block system

---

## Task Block Types

| Type | Purpose | Fields | Syncs To |
|------|---------|--------|----------|
| `blank` | Generic task | title, instructions | None |
| `url` | Single URL | url, instructions | response_data |
| `budget` | Budget range | radio options | projects.project_value |
| `client_info` | Contact info | name, company, email, phone | clients table |
| `project_info` | Project details | name, description, start_date, end_date | projects table |
| `inspiration` | Design refs | links (repeater), images | response_data |
| `brand_assets` | Brand files | image uploads with thumbnails | response_data |
| `links` | Multiple URLs | label + url (repeater, max 10) | response_data |
| `credentials` | Login info | name, link, username, password (repeater, max 10) | response_data |
| `contract` | Terms acceptance | document link, checkbox | response_data |
| `social_media` | Social handles | platform + handle (repeater) | response_data |
| `team_contacts` | Team members | name, role, email, phone (repeater) | response_data |
| `document_review` | Doc sign-off | document viewer, acknowledge checkbox | response_data |

### Budget Options (Default)
```
$1,000 - $2,500
$2,501 - $5,000
$5,001 - $10,000
$10,001 - $20,000
$20,001+
```

### Repeater Limits
All repeater fields: **max 10 entries** (hardcoded)

---

## Database Schema

### New Migration: `20241214000001_task_blocks.sql`

#### 1. Task Type Enum
```sql
CREATE TYPE client_task_type AS ENUM (
  'blank', 'url', 'budget', 'client_info', 'project_info',
  'inspiration', 'brand_assets', 'links', 'credentials',
  'contract', 'social_media', 'team_contacts', 'document_review'
);
```

#### 2. Modify `client_tasks` Table
```sql
ALTER TABLE client_tasks
  ADD COLUMN task_type client_task_type NOT NULL DEFAULT 'blank',
  ADD COLUMN task_config jsonb DEFAULT '{}'::jsonb,
  ADD COLUMN response_data jsonb DEFAULT null,
  ADD COLUMN synced_at timestamptz DEFAULT null,
  ADD COLUMN sort_order int NOT NULL DEFAULT 0;

CREATE INDEX idx_client_tasks_type ON client_tasks(task_type);
CREATE INDEX idx_client_tasks_sort ON client_tasks(project_id, sort_order);
```

#### 3. Admin Notifications Table
```sql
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
```

#### 4. Discovery Forms Tables
```sql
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

CREATE TABLE discovery_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  form_id uuid NOT NULL REFERENCES discovery_forms(id) ON DELETE RESTRICT,
  project_id uuid REFERENCES projects(id) ON DELETE SET NULL,
  responses jsonb NOT NULL DEFAULT '{}'::jsonb,
  files jsonb DEFAULT '[]'::jsonb,
  status discovery_status NOT NULL DEFAULT 'pending',
  submitted_at timestamptz DEFAULT now()
);
```

---

## Client Portal Redesign

### New Layout (Single Column)

```
┌─────────────────────────────────────────────────────┐
│ [Status Label]                   [Progress] [Focus] │
│ PROJECT TITLE                              (small)  │
│ Started: date  •  Target: date                      │
├─────────────────────────────────────────────────────┤
│ ┌─────────────────────────────────────────────────┐ │
│ │ ● X items need your attention                   │ │
│ └─────────────────────────────────────────────────┘ │
│                                                     │
│ [Task Block Card - Budget]                          │
│ [Task Block Card - Client Info]                     │
│ [Task Block Card - Brand Assets]                    │
│ ...                                                 │
│                                                     │
│ ─────────────────────────────────────────────────── │
│                                                     │
│ PROJECT OVERVIEW (populated from completed tasks)   │
│ ┌───────────────┐ ┌───────────────┐                 │
│ │ Client Info   │ │ Budget        │                 │
│ │ name, email...│ │ $5k-$10k      │                 │
│ └───────────────┘ └───────────────┘                 │
│ ┌───────────────────────────────────┐               │
│ │ Brand Assets (thumbnails)         │               │
│ └───────────────────────────────────┘               │
└─────────────────────────────────────────────────────┘
```

### Key Changes
1. **Single column** (max-w-3xl instead of 3-col grid)
2. **Progress ring + current focus** → top right, smaller
3. **Timeline** inline below title (if dates exist)
4. **"X items need attention"** integrated into task section header
5. **Task blocks** replace simple task cards with inline forms
6. **Project Overview** section shows completed task data
7. **Animations** via framer-motion (tasks slide out, data appears)

---

## Component Architecture

### New Directory: `/src/components/task-blocks/`

```
task-blocks/
  index.ts                    # Re-exports
  task-block-renderer.tsx     # Dynamic renderer based on task_type
  task-block-card.tsx         # Wrapper card for client portal
  types/
    blank-task.tsx
    url-task.tsx
    budget-task.tsx
    client-info-task.tsx
    project-info-task.tsx
    inspiration-task.tsx
    brand-assets-task.tsx
    links-task.tsx
    credentials-task.tsx
    contract-task.tsx
    social-media-task.tsx
    team-contacts-task.tsx
    document-review-task.tsx
  shared/
    repeater-field.tsx        # Reusable add/remove repeater UI
    file-upload-zone.tsx      # Drag-drop file upload
    image-thumbnail-grid.tsx  # Display uploaded images
  admin/
    task-type-selector.tsx    # Visual picker for admin
    task-config-editor.tsx    # Edit type-specific config
    task-response-viewer.tsx  # Read-only view of submissions
```

### Client Portal Components
```
/src/components/client/
  client-dashboard.tsx        # REDESIGN - single column layout
  client-header.tsx           # NEW - title + progress indicator
  project-overview.tsx        # NEW - displays completed task data
```

---

## API Routes

### Task Submission (Client-Facing)
```
POST /api/client-dashboard/[slug]/tasks/[id]/submit
```
- Validates task belongs to project
- Validates response_data matches task_type schema
- Stores response_data in client_tasks
- Triggers data sync based on task_type
- Marks task as completed
- Creates admin notification

### Admin Notifications
```
GET  /api/admin/notifications           # List (with unread count)
PATCH /api/admin/notifications/[id]     # Mark as read
```

### Discovery Forms
```
GET  /api/discovery/forms               # List forms
POST /api/discovery/forms               # Create form
GET  /api/discovery/forms/[slug]        # Get form (public)
POST /api/discovery/submissions         # Submit form (public)
POST /api/discovery/submissions/[id]/convert  # Convert to project
```

---

## Data Sync Logic

### Service: `/src/lib/services/task-sync.ts`

When a task is completed, sync data to appropriate tables:

| Task Type | Sync Action |
|-----------|-------------|
| `client_info` | UPDATE clients SET name, company, email, phone |
| `project_info` | UPDATE projects SET name, description, start_date, target_end_date |
| `budget` | UPDATE projects SET project_value (parsed from range) |
| Others | No sync (data stays in response_data) |

### Budget Parsing
```typescript
const budgetMap = {
  '$1,000-$2,500': 1750,
  '$2,501-$5,000': 3750,
  '$5,001-$10,000': 7500,
  '$10,001-$20,000': 15000,
  '$20,001+': 25000,
}
```

---

## Admin UI Updates

### ClientTasksTab Changes
1. Replace `ClientTaskModal` with new `TaskTypeModal`
2. Show task_type badge on each task
3. Add drag-to-reorder for sort_order
4. Expandable view showing response_data
5. "Edit submission" button opens response viewer/editor

### TaskTypeModal (New)
1. **Step 1**: Choose task type (visual grid of icons)
2. **Step 2**: Configure task (type-specific fields)
3. **Step 3**: Set priority, due date, status note

### Dashboard Inbox
- Show notification count badge in nav
- Include task completion notifications
- Click to view submitted data

---

## Discovery Forms Flow

### Use Case
Pre-consultation discovery forms for potential clients

### Flow
1. Admin creates discovery form template with task blocks
2. Share public link with potential client
3. Client completes discovery form before consultation call
4. Admin reviews submission
5. After call, "Convert to Project" creates project + client from data

### Pages
- `/discovery/[slug]` - Public form page
- `/admin/discovery` - Manage discovery forms
- `/admin/discovery/submissions/[id]` - View submission

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/types/index.ts` | Add all new types |
| `src/components/client/client-dashboard.tsx` | Complete redesign |
| `src/app/(admin)/projects/[id]/page.tsx` | Update ClientTasksTab, add TaskTypeModal |
| `src/app/api/client-dashboard/[slug]/tasks/[id]/route.ts` | Add submit handler |
| `supabase/migrations/` | New migration file |

## New Files to Create

| File | Purpose |
|------|---------|
| `src/components/task-blocks/*` | All task block components |
| `src/components/client/project-overview.tsx` | Display completed task data |
| `src/components/client/client-header.tsx` | New header component |
| `src/lib/services/task-sync.ts` | Data sync logic |
| `src/app/api/admin/notifications/route.ts` | Notifications API |
| `src/app/api/discovery/*` | Discovery form APIs |
| `src/app/(public)/discovery/[slug]/page.tsx` | Public discovery form |
| `src/app/(admin)/discovery/*` | Admin discovery pages |

---

## Implementation Order

1. **Database migration** - Schema changes first
2. **Types** - All type definitions in index.ts
3. **Task block components** - Start with blank, client_info, budget
4. **API routes** - Task submission + sync service
5. **Client portal redesign** - New layout + task block integration
6. **Admin UI** - TaskTypeModal + response viewer
7. **Discovery forms** - Separate consultation flow
8. **Polish** - Animations, error handling, testing

---

## Technical Decisions

- **Credentials storage**: Plain text in response_data (no encryption)
- **Animations**: Add `framer-motion` package for smooth task completion animations
- **Repeater limits**: Fixed at 10 entries for all repeater fields
