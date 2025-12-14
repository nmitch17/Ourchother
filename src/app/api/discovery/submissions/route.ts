import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

// GET /api/discovery/submissions - List all submissions (admin)
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()

    // Check auth
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json(
        { data: [], count: 0, error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const formId = searchParams.get('form_id')
    const status = searchParams.get('status')

    let query = supabase
      .from('discovery_submissions')
      .select('*, form:discovery_forms(*), project:projects(id, name, slug)', { count: 'exact' })
      .order('submitted_at', { ascending: false })

    if (formId) {
      query = query.eq('form_id', formId)
    }

    if (status) {
      query = query.eq('status', status)
    }

    const { data, count, error } = await query

    if (error) {
      return NextResponse.json(
        { data: [], count: 0, error: { code: 'DB_ERROR', message: error.message } },
        { status: 500 }
      )
    }

    return NextResponse.json({
      data: data || [],
      count: count || 0,
      error: null,
    })
  } catch (error) {
    return NextResponse.json(
      { data: [], count: 0, error: { code: 'SERVER_ERROR', message: 'Internal server error' } },
      { status: 500 }
    )
  }
}

// POST /api/discovery/submissions - Submit a discovery form (public)
export async function POST(request: NextRequest) {
  try {
    // Use admin client for public submissions
    const supabase = createAdminClient()

    const body = await request.json()
    const { form_id, responses, files } = body

    if (!form_id || !responses) {
      return NextResponse.json(
        { data: null, error: { code: 'BAD_REQUEST', message: 'form_id and responses are required' } },
        { status: 400 }
      )
    }

    // Verify form exists and is active
    const { data: form, error: formError } = await supabase
      .from('discovery_forms')
      .select('id, name')
      .eq('id', form_id)
      .eq('is_active', true)
      .single()

    if (formError || !form) {
      return NextResponse.json(
        { data: null, error: { code: 'NOT_FOUND', message: 'Form not found or inactive' } },
        { status: 404 }
      )
    }

    // Create submission
    const { data, error } = await supabase
      .from('discovery_submissions')
      .insert({
        form_id,
        responses,
        files: files || [],
        status: 'pending',
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json(
        { data: null, error: { code: 'DB_ERROR', message: error.message } },
        { status: 500 }
      )
    }

    // Create admin notification
    await supabase.from('admin_notifications').insert({
      type: 'discovery_submitted',
      title: `New discovery submission`,
      description: `Someone submitted the "${form.name}" discovery form`,
      source_type: 'discovery_submission',
      source_id: data.id,
    })

    return NextResponse.json({ data, error: null }, { status: 201 })
  } catch (error) {
    return NextResponse.json(
      { data: null, error: { code: 'SERVER_ERROR', message: 'Internal server error' } },
      { status: 500 }
    )
  }
}
