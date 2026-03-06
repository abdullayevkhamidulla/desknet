import { createClient } from '@/lib/supabase/client'
import { createClient as createServerClient } from '@/lib/supabase/server'

// Client-side database utilities
export async function getUserProfile(userId: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()

  if (error) throw error
  return data
}

export async function updateUserProfile(userId: string, updates: any) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function getEngineerProfile(userId: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('engineer_profiles')
    .select('*')
    .eq('user_id', userId)
    .single()

  if (error && error.code !== 'PGRST116') throw error
  return data
}

export async function upsertEngineerProfile(userId: string, updates: any) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('engineer_profiles')
    .upsert({ user_id: userId, ...updates }, { onConflict: 'user_id' })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function getJobs(filters?: { status?: string; recruiter_id?: string }) {
  const supabase = createClient()
  let query = supabase.from('jobs').select('*')

  if (filters?.status) {
    query = query.eq('status', filters.status)
  }
  if (filters?.recruiter_id) {
    query = query.eq('recruiter_id', filters.recruiter_id)
  }

  const { data, error } = await query.order('created_at', { ascending: false })

  if (error) throw error
  return data
}

export async function getJobById(jobId: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('jobs')
    .select('*')
    .eq('id', jobId)
    .single()

  if (error) throw error
  return data
}

export async function createJob(recruiterId: string, jobData: any) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('jobs')
    .insert({
      recruiter_id: recruiterId,
      ...jobData,
    })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function updateJob(jobId: string, updates: any) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('jobs')
    .update(updates)
    .eq('id', jobId)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function getMessages(userId: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .or(`sender_id.eq.${userId},recipient_id.eq.${userId}`)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

export async function sendMessage(senderId: string, recipientId: string, content: string, jobId?: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('messages')
    .insert({
      sender_id: senderId,
      recipient_id: recipientId,
      content,
      job_id: jobId,
    })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function markMessageAsRead(messageId: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('messages')
    .update({ read: true })
    .eq('id', messageId)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function applyForJob(jobId: string, engineerId: string, coverLetter?: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('job_applications')
    .insert({
      job_id: jobId,
      engineer_id: engineerId,
      cover_letter: coverLetter,
    })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function getJobApplications(userId: string) {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('job_applications')
    .select('*, jobs(*)')
    .or(`engineer_id.eq.${userId},job_id.in(${userId})`)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

export async function getAnnouncements(includeUnpublished = false) {
  const supabase = createClient()
  let query = supabase.from('announcements').select('*')

  if (!includeUnpublished) {
    query = query.eq('published', true)
  }

  const { data, error } = await query.order('created_at', { ascending: false })

  if (error) throw error
  return data
}

// Server-side database utilities
export async function serverGetUserProfile(userId: string) {
  const supabase = await createServerClient()
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()

  if (error) throw error
  return data
}

export async function serverGetAllEngineers() {
  const supabase = await createServerClient()
  const { data, error } = await supabase
    .from('profiles')
    .select('*, engineer_profiles(*)')
    .eq('role', 'engineer')

  if (error) throw error
  return data
}
