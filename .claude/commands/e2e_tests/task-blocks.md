# E2E Test Plan: Task Blocks Feature

> **Feature:** Task Blocks with Framer Motion Animations
> **Spec:** specs/client-task-blocks.md
> **Created:** December 13, 2024

## Overview

This test plan validates the Task Blocks feature implementation, which transforms client tasks into structured "task blocks" with:
- Typed task templates (Budget, Client Info, Brand Assets, etc.)
- Client portal redesign with single-column layout
- Task block cards with inline forms
- Framer Motion animations
- Admin task type modal

## Prerequisites

- Dev server running on port 3000 (`bun dev`)
- Test project exists with client tasks
- Admin user can login to dashboard
- Client portal accessible via project slug

---

## Test Section 1: Client Portal Layout

### 1.1 Single Column Layout
**URL:** `/project/[slug]`
**Expected:** Portal displays in single-column layout (max-w-3xl)

**Steps:**
1. Navigate to client portal
2. Verify single-column centered layout
3. Check progress ring displays in header
4. Verify current milestone shows

### 1.2 Header Component
**URL:** `/project/[slug]`
**Expected:** Header shows project name, status, progress ring, and dates

**Steps:**
1. Check project title renders in serif font
2. Verify status label shows (Getting Started, In Progress, etc.)
3. Verify progress ring with percentage
4. Check timeline dates if present

### 1.3 Action Required Banner
**URL:** `/project/[slug]`
**Expected:** Banner shows pending task count when tasks exist

**Steps:**
1. Navigate to portal with pending tasks
2. Verify banner shows "X items need your attention"
3. Check pulsing indicator dot

---

## Test Section 2: Task Block Cards

### 2.1 Task Block Display
**Expected:** Each pending task renders as a card with title, description, priority badge

**Steps:**
1. Navigate to client portal
2. Verify task cards display
3. Check each has title, description, and priority badge
4. Verify animation (fade-in-up)

### 2.2 Task Block Expansion
**Expected:** Clicking a task card expands to show the form

**Steps:**
1. Click on a task block card
2. Verify form expands with animation
3. Check form fields match task type
4. Verify submit button appears

### 2.3 Completed Tasks Section
**Expected:** Completed tasks show in separate "Completed" section

**Steps:**
1. Navigate to portal with completed tasks
2. Verify "Completed (X)" section header
3. Check completed tasks show with checkmark/strikethrough
4. Verify collapse animation for completed items

---

## Test Section 3: Task Types

### 3.1 Blank Task
**Expected:** Simple task with just title/description, no form fields

**Steps:**
1. Expand a blank-type task
2. Verify only title and instructions show
3. Check "Mark Complete" button works

### 3.2 URL Task
**Expected:** Single URL input field

**Steps:**
1. Expand a url-type task
2. Verify URL input field
3. Enter URL and submit
4. Verify task completes

### 3.3 Budget Task
**Expected:** Radio button options for budget ranges

**Steps:**
1. Expand a budget-type task
2. Verify radio options display all ranges
3. Select a budget option
4. Submit and verify completion

### 3.4 Client Info Task
**Expected:** Form with name, company, email, phone fields

**Steps:**
1. Expand a client-info task
2. Verify all four fields display
3. Fill in all fields
4. Submit and verify data syncs

### 3.5 Links Task (Repeater)
**Expected:** Repeatable label + URL pairs, max 10

**Steps:**
1. Expand a links-type task
2. Verify initial empty row
3. Add link with label
4. Click "Add Another" up to 10
5. Verify max limit enforced
6. Submit with multiple links

### 3.6 Credentials Task (Repeater)
**Expected:** Repeatable login credential sets

**Steps:**
1. Expand a credentials-type task
2. Verify fields: name, link, username, password
3. Add multiple entries
4. Submit and verify storage

---

## Test Section 4: Admin Task Type Modal

### 4.1 Modal Opening
**URL:** `/dashboard` → Project → Client Tasks Tab
**Expected:** "New Task" button opens TaskTypeModal

**Steps:**
1. Navigate to admin project page
2. Switch to Client Tasks tab
3. Click "New Task" button
4. Verify modal opens

### 4.2 Task Type Selection
**Expected:** Visual grid shows all task types with icons

**Steps:**
1. Open task type modal
2. Verify all 12 task types display
3. Click different types
4. Verify selection highlights
5. Check description shows for selected type

### 4.3 Task Configuration
**Expected:** After selecting type, config form appears

**Steps:**
1. Select a task type
2. Verify "Next" advances to config
3. Check type-specific config fields show
4. Fill in title and description
5. Proceed to final step

### 4.4 Priority and Status
**Expected:** Final step allows priority, due date, status note

**Steps:**
1. Reach final step of modal
2. Set priority (high/medium/low)
3. Set due date
4. Add status note
5. Create task
6. Verify task appears in list

### 4.5 Task Type Badge
**Expected:** Created tasks show type badge in admin list

**Steps:**
1. Create a non-blank task
2. Verify task shows in list
3. Check type badge displays correctly

---

## Test Section 5: Project Overview

### 5.1 Overview Section Visibility
**Expected:** Project Overview section appears after tasks are completed

**Steps:**
1. Complete a task with data (e.g., client_info)
2. Scroll to Project Overview section
3. Verify section visible

### 5.2 Completed Data Display
**Expected:** Completed task data displays in overview

**Steps:**
1. Complete client_info task
2. Check overview shows client information
3. Complete budget task
4. Check overview shows selected budget

---

## Test Section 6: Animations

### 6.1 Task Card Animation
**Expected:** Cards fade in with staggered delay

**Steps:**
1. Refresh client portal
2. Observe card entrance animations
3. Verify staggered timing

### 6.2 Expand/Collapse Animation
**Expected:** Smooth height animation on expand/collapse

**Steps:**
1. Click task card to expand
2. Verify smooth expand animation
3. Click again to collapse
4. Verify smooth collapse

### 6.3 Task Completion Animation
**Expected:** Completed tasks animate out of pending section

**Steps:**
1. Complete a task
2. Observe completion animation
3. Verify task moves to completed section

---

## Screenshot Checkpoints

| Test | Before Screenshot | After Screenshot |
|------|-------------------|------------------|
| 1.1 | portal-layout-before.png | portal-layout-after.png |
| 2.1 | task-cards-before.png | task-cards-expanded.png |
| 3.3 | budget-task-before.png | budget-task-completed.png |
| 4.2 | admin-modal-types.png | admin-modal-selected.png |
| 5.1 | overview-empty.png | overview-populated.png |

---

## Technical Notes

### Related Files
- `src/components/task-blocks/task-block-card.tsx` - Card wrapper
- `src/components/task-blocks/task-block-renderer.tsx` - Dynamic renderer
- `src/components/client/client-dashboard.tsx` - Portal redesign
- `src/components/client/client-header.tsx` - Header component
- `src/components/client/project-overview.tsx` - Overview section
- `src/components/task-blocks/admin/task-type-modal.tsx` - Admin modal
- `src/app/api/client-dashboard/[slug]/tasks/[id]/route.ts` - Task submission

### Test Data Requirements
- At least one project with slug for client portal access
- Mix of pending and completed client tasks
- Tasks of different types (blank, budget, client_info, links)
