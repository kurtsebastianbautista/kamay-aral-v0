import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-user-token',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function getSubFromJwt(token: string): string | null {
  try {
    const raw = token.replace(/^Bearer\s+/i, '').trim()
    const b64 = raw.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const payload = JSON.parse(atob(b64))
    return typeof payload?.sub === 'string' ? payload.sub : null
  } catch {
    return null
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }
  if (req.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405)
  }

  try {
    const { fullName, schoolId, email, password } = await req.json()

    if (!fullName?.trim() || !email?.trim() || !password?.trim()) {
      return json({ error: 'fullName, email, and password are required' }, 400)
    }

    const adminClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      { auth: { autoRefreshToken: false, persistSession: false } },
    )

    // The user's real JWT comes in x-user-token.
    // Authorization carries the anon key so Supabase's gateway accepts the request.
    const userToken = req.headers.get('x-user-token')
    console.log('[create-student] user token present:', !!userToken)
    if (!userToken) return json({ error: 'Missing user token' }, 401)

    const callerId = getSubFromJwt(userToken)
    console.log('[create-student] callerId:', callerId)
    if (!callerId) return json({ error: 'Invalid token' }, 401)

    const { data: callerProfile, error: profileLookupErr } = await adminClient
      .from('profiles')
      .select('role')
      .eq('id', callerId)
      .single()

    console.log('[create-student] role:', callerProfile?.role, 'err:', profileLookupErr?.message)
    if (callerProfile?.role !== 'teacher') {
      return json({ error: 'Only teachers can create student accounts' }, 403)
    }

    const { data: { user: newUser }, error: createErr } =
      await adminClient.auth.admin.createUser({
        email: email.trim().toLowerCase(),
        password,
        email_confirm: true,
        user_metadata: { role: 'student', full_name: fullName.trim() },
      })

    if (createErr || !newUser) {
      return json({ error: createErr?.message ?? 'Failed to create user' }, 400)
    }

    const { error: profileErr } = await adminClient.from('profiles').upsert({
      id: newUser.id,
      email: email.trim().toLowerCase(),
      role: 'student',
      full_name: fullName.trim(),
      school_id: schoolId?.trim() || null,
      must_change_credentials: true,
    })

    if (profileErr) {
      await adminClient.auth.admin.deleteUser(newUser.id)
      throw profileErr
    }

    const { error: spErr } = await adminClient.from('student_profiles').upsert({
      id: newUser.id,
      teacher_id: callerId,
    })

    if (spErr) {
      await adminClient.auth.admin.deleteUser(newUser.id)
      throw spErr
    }

    return json({ id: newUser.id, email: newUser.email })
  } catch (err) {
    console.error('[create-student] error:', err)
    return json({ error: err instanceof Error ? err.message : 'Internal server error' }, 500)
  }
})

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}
