import { createAdminClient } from '@/lib/supabase/admin'
import { NextResponse } from 'next/server'

export async function POST() {
  const supabase = createAdminClient()

  try {
    // Insert test client
    const { data: client, error: clientError } = await supabase
      .from('clients')
      .upsert({
        id: '00000000-0000-0000-0000-000000000001',
        name: 'Test Client',
        email: 'test@example.com',
        company: 'Test Company',
      })
      .select()
      .single()

    if (clientError && clientError.code !== '23505') {
      return NextResponse.json({ error: clientError.message }, { status: 500 })
    }

    // Insert test project
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .upsert({
        id: '00000000-0000-0000-0000-000000000002',
        name: 'Test E2E Project',
        slug: 'test-e2e-project',
        client_id: '00000000-0000-0000-0000-000000000001',
        status: 'active',
        project_value: 5000,
        dashboard_password: 'test123', // Plain text password for testing
      })
      .select()
      .single()

    if (projectError && projectError.code !== '23505') {
      return NextResponse.json({ error: projectError.message }, { status: 500 })
    }

    // Insert test client tasks
    const tasks = [
      {
        id: '00000000-0000-0000-0000-000000000010',
        project_id: '00000000-0000-0000-0000-000000000002',
        title: 'Select Your Budget',
        description: 'Help us understand your project scope by selecting your budget range.',
        task_type: 'budget',
        priority: 'high',
        status: 'pending',
        sort_order: 0,
      },
      {
        id: '00000000-0000-0000-0000-000000000011',
        project_id: '00000000-0000-0000-0000-000000000002',
        title: 'Your Contact Information',
        description: 'Please provide your contact details so we can reach you.',
        task_type: 'client_info',
        priority: 'high',
        status: 'pending',
        sort_order: 1,
      },
      {
        id: '00000000-0000-0000-0000-000000000012',
        project_id: '00000000-0000-0000-0000-000000000002',
        title: 'Inspiration Links',
        description: 'Share any websites or designs that inspire you for this project.',
        task_type: 'links',
        priority: 'medium',
        status: 'pending',
        sort_order: 2,
      },
      {
        id: '00000000-0000-0000-0000-000000000013',
        project_id: '00000000-0000-0000-0000-000000000002',
        title: 'Project Goals',
        description: 'Please describe your main goals for this project.',
        task_type: 'blank',
        priority: 'medium',
        status: 'pending',
        sort_order: 3,
      },
      {
        id: '00000000-0000-0000-0000-000000000014',
        project_id: '00000000-0000-0000-0000-000000000002',
        title: 'URL Submission',
        description: 'Share your current website URL if you have one.',
        task_type: 'url',
        priority: 'low',
        status: 'completed',
        sort_order: 4,
        response_data: { url: 'https://example.com' },
        completed_at: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
      },
    ]

    const { error: tasksError } = await supabase
      .from('client_tasks')
      .upsert(tasks)

    if (tasksError) {
      return NextResponse.json({ error: tasksError.message }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      data: {
        client_id: '00000000-0000-0000-0000-000000000001',
        project_id: '00000000-0000-0000-0000-000000000002',
        project_slug: 'test-e2e-project',
        tasks_created: tasks.length,
      },
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE() {
  const supabase = createAdminClient()

  try {
    // Delete in reverse order to respect foreign keys
    await supabase
      .from('client_tasks')
      .delete()
      .eq('project_id', '00000000-0000-0000-0000-000000000002')

    await supabase
      .from('projects')
      .delete()
      .eq('id', '00000000-0000-0000-0000-000000000002')

    await supabase
      .from('clients')
      .delete()
      .eq('id', '00000000-0000-0000-0000-000000000001')

    return NextResponse.json({ success: true, message: 'Test data deleted' })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
