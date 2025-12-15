# Task Blocks: Client Onboarding System

**ADW ID:** N/A
**Date:** 2025-12-14
**Specification:** specs/client-task-blocks.md

## Overview

Task Blocks transform client tasks into structured, typed templates (Budget, Client Info, Brand Assets, etc.) that serve as the primary client onboarding mechanism. When clients complete task blocks in their project portal, data automatically syncs to the database and appears in the project overview. This system also supports Discovery Forms for pre-consultation workflows.

## What Was Built

- **13 Task Block Types**: blank, url, budget, client_info, project_info, inspiration, brand_assets, links, credentials, contract, social_media, team_contacts, document_review, text_field
- **Task Block Components**: Typed forms for each task type with validation
- **Admin Task Type Modal**: Visual picker for creating typed tasks
- **Data Sync Service**: Automatic database updates when tasks are completed
- **Admin Notifications**: Alerts when clients complete tasks
- **Discovery Forms System**: Pre-consultation forms using the task block system
- **Client Portal Redesign**: Single-column layout with framer-motion animations

## Technical Implementation

### Files Created

**Task Block Components** (`src/components/task-blocks/`)
- `task-block-renderer.tsx`: Dynamic renderer based on task_type
- `task-block-card.tsx`: Wrapper card for client portal
- `types/*.tsx`: Individual components for each task type (12 files)
- `shared/repeater-field.tsx`: Reusable add/remove repeater UI
- `shared/file-upload-zone.tsx`: Drag-drop file upload
- `shared/image-thumbnail-grid.tsx`: Display uploaded images
- `admin/task-type-selector.tsx`: Visual picker for admin
- `admin/task-type-modal.tsx`: Create/edit typed tasks
- `admin/task-config-editor.tsx`: Type-specific configuration
- `admin/task-response-viewer.tsx`: Read-only submission viewer

**Client Components** (`src/components/client/`)
- `client-header.tsx`: New header with progress indicator
- `project-overview.tsx`: Displays completed task data

**API Routes**
- `src/app/api/admin/notifications/route.ts`: Notifications list
- `src/app/api/admin/notifications/[id]/route.ts`: Mark as read
- `src/app/api/discovery/forms/route.ts`: List/create forms
- `src/app/api/discovery/forms/[slug]/route.ts`: Get public form
- `src/app/api/discovery/submissions/route.ts`: Submit form
- `src/app/api/discovery/submissions/[id]/route.ts`: Get submission
- `src/app/api/discovery/submissions/[id]/convert/route.ts`: Convert to project

**Services**
- `src/lib/services/task-sync.ts`: Data sync logic for task completion

### Files Modified

- `src/types/index.ts`: Added ClientTaskType enum and metadata types
- `src/components/client/client-dashboard.tsx`: Complete redesign with task blocks
- `src/app/(admin)/projects/[id]/page.tsx`: Updated ClientTasksTab with TaskTypeModal
- `src/app/api/client-dashboard/[slug]/tasks/[id]/route.ts`: Added submit handler with sync

### Key Changes

- **Task Type Enum**: 13 typed task categories with icons and metadata
- **Database Schema**: New columns on client_tasks (task_type, task_config, response_data, synced_at, sort_order)
- **Auto-Sync**: client_info, project_info, and budget tasks sync data to respective tables
- **Framer Motion Animations**: Tasks animate out on completion, data animates in
- **Repeater Fields**: Max 10 entries for links, credentials, social_media, team_contacts
- **Inline Layout**: Task cards use horizontal layout on desktop (task info left, action area right), stacking vertically on mobile

## How to Use

### Admin: Creating Task Blocks

1. Navigate to a project page (`/projects/[id]`)
2. Go to the "Client Tasks" tab
3. Click "Add Task" to open the Task Type Modal
4. Step 1: Select a task type from the visual grid
5. Step 2: Configure type-specific settings (e.g., budget ranges, instructions)
6. Step 3: Set priority, due date, and status note
7. Click "Create Task" to save

### Client: Completing Task Blocks

1. Access project portal at `/project/[slug]`
2. View pending tasks with inline forms
3. Fill out the task form (varies by type)
4. Click "Submit" to complete the task
5. Data syncs automatically to the project overview

### Admin: Viewing Completed Tasks

1. Navigate to the project's Client Tasks tab
2. Completed tasks show a "View Response" button
3. Click to see the submitted data in a read-only viewer
4. For synced tasks, data also appears in relevant project fields

## Task Type Reference

| Type | Purpose | Syncs To |
|------|---------|----------|
| `blank` | Generic task | None |
| `url` | Single URL | response_data |
| `budget` | Budget range selection | projects.project_value |
| `client_info` | Contact details | clients table |
| `project_info` | Project details | projects table |
| `inspiration` | Design references | response_data |
| `brand_assets` | Brand file uploads | response_data |
| `links` | Multiple URLs | response_data |
| `credentials` | Login credentials | response_data |
| `contract` | Terms acceptance | response_data |
| `social_media` | Social handles | response_data |
| `team_contacts` | Team members | response_data |
| `document_review` | Doc acknowledgment | response_data |
| `text_field` | Free-text response | response_data |

## Configuration

### Budget Options (Default)
Configure in task_config when creating a budget task:
- $1,000 - $2,500
- $2,501 - $5,000
- $5,001 - $10,000
- $10,001 - $20,000
- $20,001+

### Repeater Limits
All repeater fields are hardcoded to max 10 entries.

## Testing

1. Create a new project and add various task types
2. Access the client portal as a client
3. Complete each task type and verify:
   - Form validation works
   - Data saves to response_data
   - Sync tasks update the correct tables
   - Animations play on completion
   - Admin can view submitted responses

## Notes

- **Credentials Storage**: Plain text in response_data (no encryption)
- **framer-motion**: Required dependency for animations (`bun add framer-motion`)
- **Icons**: Uses css.gg icons loaded via link tag in layout.tsx
- **Discovery Forms**: Separate workflow for pre-consultation, can be converted to projects
