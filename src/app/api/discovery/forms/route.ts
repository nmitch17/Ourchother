import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import type { ApiListResponse, DiscoveryForm } from '@/types'

// GET /api/discovery/forms - List all discovery forms (admin)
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

    const { data, count, error } = await supabase
      .from('discovery_forms')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })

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

// POST /api/discovery/forms - Create a new discovery form
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    // Check auth
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json(
        { data: null, error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { name, description, tasks, is_active } = body

    if (!name) {
      return NextResponse.json(
        { data: null, error: { code: 'BAD_REQUEST', message: 'Name is required' } },
        { status: 400 }
      )
    }

    // Generate slug from name
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      + '-' + Date.now().toString(36)

    const { data, error } = await supabase
      .from('discovery_forms')
      .insert({
        slug,
        name,
        description: description || null,
        tasks: tasks || [],
        is_active: is_active ?? true,
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json(
        { data: null, error: { code: 'DB_ERROR', message: error.message } },
        { status: 500 }
      )
    }

    return NextResponse.json({ data, error: null }, { status: 201 })
  } catch (error) {
    return NextResponse.json(
      { data: null, error: { code: 'SERVER_ERROR', message: 'Internal server error' } },
      { status: 500 }
    )
  }
}
