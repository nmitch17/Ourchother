import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import type { ClientInfoTaskResponse, ProjectInfoTaskResponse, BudgetTaskResponse } from '@/types'
import { BUDGET_VALUE_MAP } from '@/types'

// POST /api/discovery/submissions/[id]/convert - Convert submission to project (admin)
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { id } = await params

    // Check auth
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json(
        { data: null, error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 }
      )
    }

    // Get submission with form
    const { data: submission, error: submissionError } = await supabase
      .from('discovery_submissions')
      .select('*, form:discovery_forms(*)')
      .eq('id', id)
      .single()

    if (submissionError || !submission) {
      return NextResponse.json(
        { data: null, error: { code: 'NOT_FOUND', message: 'Submission not found' } },
        { status: 404 }
      )
    }

    if (submission.status === 'converted') {
      return NextResponse.json(
        { data: null, error: { code: 'BAD_REQUEST', message: 'Submission already converted' } },
        { status: 400 }
      )
    }

    const responses = submission.responses || {}

    // Extract client info from responses
    let clientData = {
      name: 'Unknown Client',
      email: 'unknown@example.com',
      company: null as string | null,
      phone: null as string | null,
    }

    // Look for client_info task response
    for (const [taskId, response] of Object.entries(responses)) {
      if (response && typeof response === 'object' && 'email' in response) {
        const clientInfo = response as ClientInfoTaskResponse
        clientData = {
          name: clientInfo.name || clientData.name,
          email: clientInfo.email || clientData.email,
          company: clientInfo.company || null,
          phone: clientInfo.phone || null,
        }
        break
      }
    }

    // Create or find client
    let clientId: string

    const { data: existingClient } = await supabase
      .from('clients')
      .select('id')
      .eq('email', clientData.email)
      .single()

    if (existingClient) {
      clientId = existingClient.id
      // Update existing client
      await supabase
        .from('clients')
        .update({
          name: clientData.name,
          company: clientData.company,
          phone: clientData.phone,
          updated_at: new Date().toISOString(),
        })
        .eq('id', clientId)
    } else {
      // Create new client
      const { data: newClient, error: clientError } = await supabase
        .from('clients')
        .insert(clientData)
        .select()
        .single()

      if (clientError || !newClient) {
        return NextResponse.json(
          { data: null, error: { code: 'DB_ERROR', message: 'Failed to create client' } },
          { status: 500 }
        )
      }
      clientId = newClient.id
    }

    // Extract project info from responses
    const projectData = {
      name: submission.form?.name || 'New Project',
      description: null as string | null,
      start_date: null as string | null,
      target_end_date: null as string | null,
      project_value: null as number | null,
    }

    for (const [taskId, response] of Object.entries(responses)) {
      if (response && typeof response === 'object') {
        // Project info
        if ('name' in response && 'description' in response) {
          const projectInfo = response as ProjectInfoTaskResponse
          projectData.name = projectInfo.name || projectData.name
          projectData.description = projectInfo.description || null
          projectData.start_date = projectInfo.start_date || null
          projectData.target_end_date = projectInfo.end_date || null
        }

        // Budget
        if ('selected_budget' in response) {
          const budgetInfo = response as BudgetTaskResponse
          projectData.project_value = BUDGET_VALUE_MAP[budgetInfo.selected_budget] || null
        }
      }
    }

    // Generate slug
    const slug = projectData.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      + '-' + Date.now().toString(36)

    // Create project
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .insert({
        slug,
        name: projectData.name,
        client_id: clientId,
        status: 'pending',
        description: projectData.description,
        start_date: projectData.start_date,
        target_end_date: projectData.target_end_date,
        project_value: projectData.project_value,
      })
      .select()
      .single()

    if (projectError || !project) {
      return NextResponse.json(
        { data: null, error: { code: 'DB_ERROR', message: 'Failed to create project' } },
        { status: 500 }
      )
    }

    // Update submission status
    await supabase
      .from('discovery_submissions')
      .update({
        status: 'converted',
        project_id: project.id,
      })
      .eq('id', id)

    return NextResponse.json({
      data: {
        project,
        client_id: clientId,
      },
      error: null,
    })
  } catch (error) {
    console.error('Convert submission error:', error)
    return NextResponse.json(
      { data: null, error: { code: 'SERVER_ERROR', message: 'Internal server error' } },
      { status: 500 }
    )
  }
}
