import { supabase } from '../supabase'

export async function toggleSuivi(aoId: string, actuellementSuivi: boolean) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Non authentifié' }

  const { data: profile } = await supabase
    .from('utilisateurs')
    .select('entreprise_id')
    .eq('id', user.id)
    .single()

  if (!profile?.entreprise_id) return { error: 'Entreprise introuvable' }

  if (actuellementSuivi) {
    const { error } = await supabase
      .from('ao_suivis')
      .delete()
      .eq('ao_id', aoId)
      .eq('entreprise_id', profile.entreprise_id)
    if (error) return { error: error.message }
  } else {
    const { error } = await supabase
      .from('ao_suivis')
      .insert({ ao_id: aoId, entreprise_id: profile.entreprise_id })
    if (error) return { error: error.message }
  }

  return { success: true }
}