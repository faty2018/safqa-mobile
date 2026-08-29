import { supabase } from '../supabase'

export async function getStaffRole(): Promise<'super_admin' | 'expert' | null> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data } = await supabase
    .from('staff_safqa')
    .select('role')
    .eq('id', user.id)
    .maybeSingle()

  return data?.role ?? null
}