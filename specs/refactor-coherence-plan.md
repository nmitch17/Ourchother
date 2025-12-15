# Ourchother Refactor Plan: Coherence & Data Visibility

## Overview

A phased refactor to remove deprecated onboarding flow, surface client task responses in admin dashboard, add notification badges, and implement project archival.

---

## Phase 1: Remove Onboarding + Add Response Display

### 1.1 Database Migration

**Create:** `supabase/migrations/20241216000001_remove_onboarding.sql`
```sql
DROP TABLE IF EXISTS onboarding_links;
DROP TABLE IF EXISTS onboarding_submissions;
DROP TABLE IF EXISTS onboarding_templates;
DROP TYPE IF EXISTS submission_status;
-- Note: Leave 'onboarding_submitted' in notification_type enum (harmless)
```

### 1.2 Files to DELETE (18 files)

**Admin Pages:**
- `src/app/(admin)/onboarding/page.tsx`
- `src/app/(admin)/onboarding/templates/page.tsx`
- `src/app/(admin)/onboarding/submissions/[id]/page.tsx`
- Delete entire `src/app/(admin)/onboarding/` directory

**Public Pages:**
- `src/app/(public)/onboard/[template]/[id]/page.tsx`
- Delete entire `src/app/(public)/onboard/` directory

**API Routes:**
- `src/app/api/onboarding/` (entire directory)
- `src/app/api/projects/[id]/import-onboarding/route.ts`

**Components:**
- `src/components/forms/onboarding-form.tsx`

### 1.3 Files to MODIFY

#### `src/types/index.ts`
- Remove `SubmissionStatus` type
- Remove `OnboardingTemplateField` interface
- Remove `OnboardingTemplate` interface
- Remove `OnboardingSubmission` interface
- Remove `OnboardingLink` interface
- Remove `onboarding_submissions?: OnboardingSubmission[]` from `Project` interface

#### `src/components/admin/sidebar.tsx`
- Remove line 20: `{ href: '/onboarding', label: 'Onboarding', icon: 'clipboard' }`

#### `src/app/(admin)/dashboard/page.tsx`
- Remove `OnboardingSubmission` import
- Remove submissions fetching (`fetchSubmissions` function)
- Remove submission items from `inboxItems` array building
- Update "View all" link from `/onboarding` to `/inbox`

#### `src/app/(admin)/projects/[id]/page.tsx`
**Major changes:**
- Remove `'onboarding'` from tab type union
- Remove Onboarding tab from tabs array
- Remove `OnboardingTab` component definition (~200 lines)
- Remove `ImportOnboardingModal` component definition (~140 lines)
- Remove "Import from Onboarding" button from header
- Remove related state (`showImportModal`, etc.)

**Add response display to ClientTasksTab:**
```tsx
// Import at top of file
import { TaskResponseViewer } from '@/components/task-blocks'

// Add state inside ClientTasksTab
const [expandedTasks, setExpandedTasks] = useState<Set<string>>(new Set())

// Add toggle function
const toggleExpand = (taskId: string) => {
  setExpandedTasks(prev => {
    const next = new Set(prev)
    next.has(taskId) ? next.delete(taskId) : next.add(taskId)
    return next
  })
}

// In task card render, after existing content, add:
{task.status === 'completed' && task.response_data && (
  <div className="mt-3 pt-3 border-t border-[var(--border)]">
    <button onClick={() => toggleExpand(task.id)} className="flex items-center gap-2 text-sm text-[var(--muted)] hover:text-[var(--foreground)]">
      <Icon name={expandedTasks.has(task.id) ? 'chevron-down' : 'chevron-right'} className="w-4 h-4" />
      View Response
    </button>
    {expandedTasks.has(task.id) && (
      <div className="mt-3 p-3 bg-[var(--background)] rounded-lg">
        <TaskResponseViewer task={task} />
      </div>
    )}
  </div>
)}
```

### 1.4 Order of Operations

1. Modify `src/types/index.ts` (remove onboarding types)
2. Modify `src/components/admin/sidebar.tsx` (remove nav item)
3. Modify `src/app/(admin)/dashboard/page.tsx` (remove submission fetching)
4. Modify `src/app/(admin)/projects/[id]/page.tsx` (remove onboarding tab, add response display)
5. Delete all onboarding files/directories
6. Create migration file
7. Test app compiles and runs
8. Run migration on database

---

## Phase 2: Notifications System + Badges

### 2.1 New Files to CREATE

#### `src/hooks/useUnreadCount.ts`
Custom hook to fetch unread notification count with refresh capability.

#### `src/components/admin/notification-badge.tsx`
Small badge component showing unread count, fetches from API.

#### `src/app/(admin)/inbox/page.tsx`
Full inbox page with:
- List all notifications (paginated)
- Filter by type, read/unread status
- Mark individual as read
- Mark all as read
- Click to navigate to source

### 2.2 Files to MODIFY

#### `src/components/admin/sidebar.tsx`
- Add "Inbox" nav item after Dashboard with badge:
```tsx
{ href: '/inbox', label: 'Inbox', icon: 'mail', showBadge: true }
```
- Import and render `NotificationBadge` conditionally

#### `src/app/(admin)/projects/[id]/page.tsx`
- Add badge to "Client Tasks" tab showing pending task count

#### `src/app/api/admin/notifications/route.ts`
- Add `type` filter parameter for filtering by notification type

### 2.3 Order of Operations

1. Create `src/hooks/useUnreadCount.ts`
2. Create `src/components/admin/notification-badge.tsx`
3. Create `src/app/(admin)/inbox/page.tsx`
4. Modify `src/components/admin/sidebar.tsx`
5. Modify project detail page for tab badge
6. Test end-to-end notification flow

---

## Phase 3: Project Archival + Confirmed Delete

### 3.1 Database Migration

**Create:** `supabase/migrations/20241217000001_project_archival.sql`
```sql
ALTER TYPE project_status ADD VALUE IF NOT EXISTS 'archived' AFTER 'cancelled';
ALTER TABLE projects ADD COLUMN IF NOT EXISTS archived_at timestamptz DEFAULT null;
CREATE INDEX IF NOT EXISTS idx_projects_archived ON projects(status) WHERE status = 'archived';
```

### 3.2 New Files to CREATE

#### `src/components/admin/archive-modal.tsx`
Simple confirmation modal for archiving.

#### `src/components/admin/delete-confirm-modal.tsx`
Modal requiring user to type project name to confirm deletion.

### 3.3 Files to MODIFY

#### `src/types/index.ts`
- Add `'archived'` to `ProjectStatus` type
- Add `archived_at: string | null` to `Project` interface

#### `src/app/(admin)/projects/[id]/page.tsx`
- Add Archive button (for non-archived projects)
- Replace simple `confirm()` delete with `DeleteConfirmModal`
- Add modals and handlers for archive/delete

#### `src/app/(admin)/projects/page.tsx`
- Add toggle to show/hide archived projects (hidden by default)
- Update project list query to filter archived

### 3.4 Order of Operations

1. Modify `src/types/index.ts`
2. Create archive and delete modal components
3. Modify project detail page
4. Modify projects list page
5. Create migration file
6. Test archive/delete flows
7. Run migration

---

## Critical Files Summary

| File | Phase | Changes |
|------|-------|---------|
| `src/app/(admin)/projects/[id]/page.tsx` | 1, 2, 3 | Remove onboarding tab, add response viewer, add badges, add archive/delete modals |
| `src/types/index.ts` | 1, 3 | Remove onboarding types, add archived status |
| `src/components/admin/sidebar.tsx` | 1, 2 | Remove Onboarding nav, add Inbox nav with badge |
| `src/app/(admin)/dashboard/page.tsx` | 1 | Remove onboarding submissions fetch |
| `src/app/(admin)/inbox/page.tsx` | 2 | New file - dedicated inbox page |
| `src/app/(admin)/projects/page.tsx` | 3 | Add archived filter toggle |

---

## Pre-Implementation Notes

1. **Backup onboarding data** before running Phase 1 migration (export submissions for reference)
2. **TaskResponseViewer already exists** at `src/components/task-blocks/admin/task-response-viewer.tsx` - just import and use
3. **Notifications table exists** - `admin_notifications` with `is_read` flag already in place
4. Discovery form feature deferred to future effort
