# Task Blocks Feature - Fixes and Enhancements

## Summary

Multiple fixes and enhancements to the client tasks feature including modal styling, inbox notifications, completed tasks UI, progress ring visibility, renaming milestones to work streams with start dates, and completion celebration message.

---

## 1. Fix Modal Header Transparency

**Problem**: In the task creation modal, the header is transparent - scrolling content is visible through it.

**File**: `src/components/task-blocks/admin/task-type-modal.tsx`

**Fix**: Line 165 - The CardHeader has `bg-[var(--card)]` but the modal scrolls within the Card. Add explicit background with `backdrop-blur` or solid background to ensure opacity:
```tsx
// Change from:
<CardHeader className="flex flex-row items-center justify-between sticky top-0 bg-[var(--card)] z-10 border-b border-[var(--border)]">

// Change to:
<CardHeader className="flex flex-row items-center justify-between sticky top-0 bg-[var(--card)]/100 backdrop-blur-sm z-10 border-b border-[var(--border)]">
```

---

## 2. Show Client Task Completions in Dashboard Inbox

**Problem**: When clients complete tasks, this should appear in the admin dashboard inbox, but currently only onboarding submissions are shown.

**Files**:
- `src/app/(admin)/dashboard/page.tsx` - Add fetch for admin_notifications
- `src/app/api/admin/notifications/route.ts` - Already exists

**Implementation**:
1. In dashboard page, fetch from `/api/admin/notifications`
2. Convert `task_completed` notifications to `InboxItem` with type `'client_task_done'`
3. Merge with existing submission items and sort by timestamp
4. Link to project page client tasks tab: `/projects/[project_id]?tab=client-tasks`

---

## 3. Make Completed Tasks Section Collapsible (Collapsed by Default)

**Problem**: Completed tasks should be in a collapsible section at the very bottom, collapsed by default showing only "Completed (X)".

**File**: `src/components/client/client-dashboard.tsx`

**Implementation**:
1. Add state: `const [completedExpanded, setCompletedExpanded] = useState(false)`
2. Move completed tasks section to the very bottom (after deliverables, after Project Roadmap)
3. Make it collapsible with chevron icon toggle
4. Show "Completed (X)" header with expand/collapse functionality
5. Only render completed task cards when expanded

---

## 4. Fix Status Circle (Progress Ring) Visibility

**Problem**: The progress ring in the client header is blank when there's no milestone/task data.

**File**: `src/components/client/client-header.tsx`

**Current Logic** (in `client-dashboard.tsx`):
- If milestones exist: percentage of completed milestones
- If no milestones but dates: time-based progress
- If neither: 0% (shows empty ring)

**Fix**: Conditionally hide the progress ring when there's no meaningful data to display:
1. Pass a `showProgress` prop or check if `progress > 0` or milestones exist
2. In `client-header.tsx`, only render `<ProgressRing>` when there's data:
```tsx
{(project.milestones?.length > 0 || (project.start_date && project.target_end_date)) && (
  <ProgressRing progress={progress} ... />
)}
```

---

## 5. Rename "Milestones" to "Work Streams" + Add Start Date

**Problem**: Need to rename milestones to work streams throughout the dashboard, and add a start_date field for proper Gantt chart rendering.

### 5a. Database Migration

**New File**: `supabase/migrations/[timestamp]_add_milestone_start_date.sql`
```sql
ALTER TABLE milestones ADD COLUMN start_date date;
```

### 5b. Update Types

**File**: `src/types/index.ts`
- Add `start_date: string | null` to `Milestone` interface
- Add `start_date: string` to `MilestoneFormData` interface

### 5c. UI Text Changes (Milestones → Work Streams)

**Files to update**:
- `src/app/(admin)/projects/[id]/page.tsx`:
  - Line 907: "Milestones" → "Work Streams"
  - Line 909: "+ Add Milestone" → "+ Add Work Stream"
  - Line 916: "No milestones yet" → "No work streams yet"
  - Line 923: "Add your first milestone" → "Add your first work stream"
  - Line 1053: "Edit Milestone"/"New Milestone" → "Edit Work Stream"/"New Work Stream"
  - Alert messages for milestone operations
- `src/components/client/client-dashboard.tsx`:
  - Line 209: "Key milestones and progress" → "Key phases and progress"
  - Line 228: "Project Milestones" → "Project Timeline"
- `src/components/client/gantt-chart.tsx` - Update any text references

### 5d. Add Start Date to Milestone Modal

**File**: `src/app/(admin)/projects/[id]/page.tsx` (MilestoneModal function)
- Add `start_date` to formData state (line 987-992)
- Add Start Date input field before Due Date (around line 1082)
- Update display in milestone card to show date range if both dates exist

### 5e. Update Gantt Chart to Show Span Bars

**File**: `src/components/client/gantt-chart.tsx`

Transform from marker-based to traditional Gantt bar display:
- Each work stream rendered as a horizontal bar spanning from `start_date` to `due_date`
- Bar color based on status (green=complete, accent=in_progress, red=blocked, gray=upcoming)
- Work stream name displayed within or adjacent to the bar
- Keep the "today" marker as a vertical line
- If a work stream only has `due_date` (no start_date), fall back to a marker at that position

---

## 6. Show "Added" Indicator for Task Types Already Used

**Problem**: In the task type selector, need visual indicator when a task type has already been created for the project.

**Files**:
- `src/components/task-blocks/admin/task-type-selector.tsx`
- `src/components/task-blocks/admin/task-type-modal.tsx`

**Implementation**:
1. Pass `existingTaskTypes: ClientTaskType[]` prop to TaskTypeSelector
2. In TaskTypeModal, gather existing types from project's client_tasks
3. In TaskTypeSelector, for each type that exists in `existingTaskTypes`:
   - Add subtle green border: `border-green-300/50`
   - Add "Added" indicator at top-right corner:
   ```tsx
   {isAlreadyAdded && (
     <span className="absolute top-1 right-1 text-[9px] font-medium text-green-600">
       Added
     </span>
   )}
   ```
4. User can still click to add another (no blocking)

---

## 7. Celebration Message When All Tasks Complete

**Problem**: When client finishes all tasks, show a congratulatory message.

**File**: `src/components/client/client-dashboard.tsx`

**Implementation**:
1. Check if `pendingTasks.length === 0 && blockedTasks.length === 0 && completedTasks.length > 0`
2. Display celebration card in place of "Your Tasks" section:
```tsx
<Card className="border-green-200 bg-green-50">
  <CardContent className="py-8 text-center">
    <div className="text-4xl mb-3">🎉</div>
    <h3 className="text-lg font-semibold text-green-800 mb-2">Complete!</h3>
    <p className="text-sm text-green-700 max-w-md mx-auto">
      Thanks for your submission. We will reach out soon to let you know the next steps.
      If you have any questions or requests, reach out at ourchother@gmail.com
    </p>
  </CardContent>
</Card>
```

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/components/task-blocks/admin/task-type-modal.tsx` | Fix header opacity |
| `src/app/(admin)/dashboard/page.tsx` | Add notifications fetch, merge into inbox |
| `src/components/client/client-dashboard.tsx` | Collapsible completed section, celebration message, hide progress ring logic |
| `src/components/client/client-header.tsx` | Conditionally show progress ring |
| `src/app/(admin)/projects/[id]/page.tsx` | Rename milestones→work streams, add start_date field |
| `src/types/index.ts` | Add start_date to Milestone types |
| `src/components/task-blocks/admin/task-type-selector.tsx` | Add "Added" indicator |
| `src/components/client/gantt-chart.tsx` | Update text, use work stream start dates |
| `supabase/migrations/` | New migration for start_date column |

---

## Implementation Order

1. **Quick fixes first**: Modal header, progress ring visibility
2. **Dashboard inbox**: Fetch and display task completion notifications
3. **Client portal UX**: Collapsible completed section, celebration message
4. **Task type selector**: "Added" indicator
5. **Work streams rename**: Text changes across files
6. **Database + start date**: Migration, type updates, form updates, Gantt chart
