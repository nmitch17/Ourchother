import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { verifyClientToken } from '@/lib/utils/password'
import { syncTaskData, createTaskNotification } from '@/lib/services/task-sync'
import { cookies } from 'next/headers'
import type { TaskResponseData, ClientTask } from '@/types'

// POST /api/client-dashboard/[slug]/tasks/[id] - Mark task as completed (legacy)
// PUT /api/client-dashboard/[slug]/tasks/[id] - Submit task with response data
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string; id: string }> }
) {
  try {
    const supabase = createAdminClient()
    const { slug, id } = await params

    // Check for auth token in cookies
    const cookieStore = await cookies()
    const token = cookieStore.get(`client_token_${slug}`)?.value

    if (!token) {
      return NextResponse.json(
        { data: null, error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 }
      )
    }

    // Verify token
    const payload = verifyClientToken(token)
    if (!payload) {
      return NextResponse.json(
        { data: null, error: { code: 'INVALID_TOKEN', message: 'Invalid or expired token' } },
        { status: 401 }
      )
    }

    // Verify the task belongs to this project
    const { data: task, error: taskError } = await supabase
      .from('client_tasks')
      .select('*, project:projects(*)')
      .eq('id', id)
      .single()

    if (taskError || !task) {
      return NextResponse.json(
        { data: null, error: { code: 'NOT_FOUND', message: 'Task not found' } },
        { status: 404 }
      )
    }

    if (task.project_id !== payload.projectId) {
      return NextResponse.json(
        { data: null, error: { code: 'FORBIDDEN', message: 'You do not have access to this task' } },
        { status: 403 }
      )
    }

    // Update the task status
    const { data: updatedTask, error: updateError } = await supabase
      .from('client_tasks')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single()

    if (updateError) {
      return NextResponse.json(
        { data: null, error: { code: 'DB_ERROR', message: updateError.message } },
        { status: 500 }
      )
    }

    return NextResponse.json({ data: updatedTask, error: null })
  } catch (error) {
    return NextResponse.json(
      { data: null, error: { code: 'SERVER_ERROR', message: 'Internal server error' } },
      { status: 500 }
    )
  }
}

// PUT /api/client-dashboard/[slug]/tasks/[id] - Submit task with response data
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string; id: string }> }
) {
  try {
    const supabase = createAdminClient()
    const { slug, id } = await params

    // Check for auth token in cookies
    const cookieStore = await cookies()
    const token = cookieStore.get(`client_token_${slug}`)?.value

    if (!token) {
      return NextResponse.json(
        { data: null, error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 }
      )
    }

    // Verify token
    const payload = verifyClientToken(token)
    if (!payload) {
      return NextResponse.json(
        { data: null, error: { code: 'INVALID_TOKEN', message: 'Invalid or expired token' } },
        { status: 401 }
      )
    }

    // Parse request body
    const body = await request.json()
    const responseData = body.response_data as TaskResponseData

    if (!responseData) {
      return NextResponse.json(
        { data: null, error: { code: 'BAD_REQUEST', message: 'Missing response_data' } },
        { status: 400 }
      )
    }

    // Verify the task belongs to this project
    const { data: task, error: taskError } = await supabase
      .from('client_tasks')
      .select('*, project:projects(id, name)')
      .eq('id', id)
      .single()

    if (taskError || !task) {
      return NextResponse.json(
        { data: null, error: { code: 'NOT_FOUND', message: 'Task not found' } },
        { status: 404 }
      )
    }

    if (task.project_id !== payload.projectId) {
      return NextResponse.json(
        { data: null, error: { code: 'FORBIDDEN', message: 'You do not have access to this task' } },
        { status: 403 }
      )
    }

    // Sync task data to appropriate tables based on task type
    const syncResult = await syncTaskData(task as ClientTask, responseData)

    // Update the task with response data and mark as completed
    const { data: updatedTask, error: updateError } = await supabase
      .from('client_tasks')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString(),
        response_data: responseData,
        synced_at: syncResult.success && syncResult.synced_table ? new Date().toISOString() : null,
      })
      .eq('id', id)
      .select()
      .single()

    if (updateError) {
      return NextResponse.json(
        { data: null, error: { code: 'DB_ERROR', message: updateError.message } },
        { status: 500 }
      )
    }

    // Create admin notification
    await createTaskNotification(task as ClientTask, task.project?.name || 'Unknown Project')

    return NextResponse.json({
      data: updatedTask,
      sync_result: syncResult,
      error: null,
    })
  } catch (error) {
    console.error('Task submission error:', error)
    return NextResponse.json(
      { data: null, error: { code: 'SERVER_ERROR', message: 'Internal server error' } },
      { status: 500 }
    )
  }
}
