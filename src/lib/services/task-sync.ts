import { createAdminClient } from '@/lib/supabase/admin'
import type {
  ClientTask,
  TaskResponseData,
  ClientInfoTaskResponse,
  ProjectInfoTaskResponse,
  BudgetTaskResponse,
  BUDGET_VALUE_MAP,
} from '@/types'

const budgetValueMap: Record<string, number> = {
  '$1,000 - $2,500': 1750,
  '$2,501 - $5,000': 3750,
  '$5,001 - $10,000': 7500,
  '$10,001 - $20,000': 15000,
  '$20,001+': 25000,
}

interface SyncResult {
  success: boolean
  synced_table?: string
  error?: string
}

/**
 * Sync task response data to the appropriate database tables
 * based on task type. Called after a task is submitted.
 */
export async function syncTaskData(
  task: ClientTask,
  responseData: TaskResponseData
): Promise<SyncResult> {
  const supabase = createAdminClient()
  const taskType = task.task_type

  try {
    switch (taskType) {
      case 'client_info':
        return await syncClientInfo(supabase, task.project_id, responseData as ClientInfoTaskResponse)

      case 'project_info':
        return await syncProjectInfo(supabase, task.project_id, responseData as ProjectInfoTaskResponse)

      case 'budget':
        return await syncBudget(supabase, task.project_id, responseData as BudgetTaskResponse)

      default:
        // No sync needed for other task types
        return { success: true }
    }
  } catch (error) {
    console.error('Task sync error:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

/**
 * Sync client info to the clients table
 */
async function syncClientInfo(
  supabase: ReturnType<typeof createAdminClient>,
  projectId: string,
  data: ClientInfoTaskResponse
): Promise<SyncResult> {
  // First, get the project to find the client_id
  const { data: project, error: projectError } = await supabase
    .from('projects')
    .select('client_id')
    .eq('id', projectId)
    .single()

  if (projectError || !project?.client_id) {
    return { success: false, error: 'Could not find associated client' }
  }

  // Update the client record
  const { error: updateError } = await supabase
    .from('clients')
    .update({
      name: data.name,
      company: data.company || null,
      email: data.email,
      phone: data.phone || null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', project.client_id)

  if (updateError) {
    return { success: false, error: updateError.message }
  }

  return { success: true, synced_table: 'clients' }
}

/**
 * Sync project info to the projects table
 */
async function syncProjectInfo(
  supabase: ReturnType<typeof createAdminClient>,
  projectId: string,
  data: ProjectInfoTaskResponse
): Promise<SyncResult> {
  const updateData: Record<string, any> = {
    updated_at: new Date().toISOString(),
  }

  if (data.name) {
    updateData.name = data.name
  }

  if (data.description) {
    updateData.description = data.description
  }

  if (data.start_date) {
    updateData.start_date = data.start_date
  }

  if (data.end_date) {
    updateData.target_end_date = data.end_date
  }

  const { error: updateError } = await supabase
    .from('projects')
    .update(updateData)
    .eq('id', projectId)

  if (updateError) {
    return { success: false, error: updateError.message }
  }

  return { success: true, synced_table: 'projects' }
}

/**
 * Sync budget selection to the projects table
 */
async function syncBudget(
  supabase: ReturnType<typeof createAdminClient>,
  projectId: string,
  data: BudgetTaskResponse
): Promise<SyncResult> {
  const budgetValue = budgetValueMap[data.selected_budget] || null

  const { error: updateError } = await supabase
    .from('projects')
    .update({
      project_value: budgetValue,
      updated_at: new Date().toISOString(),
    })
    .eq('id', projectId)

  if (updateError) {
    return { success: false, error: updateError.message }
  }

  return { success: true, synced_table: 'projects.project_value' }
}

/**
 * Create an admin notification for task completion
 */
export async function createTaskNotification(
  task: ClientTask,
  projectName: string
): Promise<void> {
  const supabase = createAdminClient()

  await supabase.from('admin_notifications').insert({
    type: 'task_completed',
    title: `Task completed: ${task.title}`,
    description: `A client completed "${task.title}" for project "${projectName}"`,
    source_type: 'client_task',
    source_id: task.id,
    project_id: task.project_id,
  })
}
