import { supabase } from '../supabase'

export type MonProfil = {
  id: string
  nom: string
  email: string
  role: string
  entrepriseId: string
}

export async function getMonProfil(): Promise<MonProfil | null> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data, error } = await supabase
    .from('utilisateurs')
    .select('*')
    .eq('id', user.id)
    .single()

  if (error || !data) return null

  return {
    id: data.id,
    nom: data.nom ?? '',
    email: data.email,
    role: data.role,
    entrepriseId: data.entreprise_id,
  }
}

export async function updateNom(userId: string, nom: string) {
  const { error } = await supabase.from('utilisateurs').update({ nom }).eq('id', userId)
  return error ? { error: error.message } : { success: true }
}

export async function updatePassword(newPassword: string) {
  if (newPassword.length < 8) return { error: '8 caractères minimum' }
  const { error } = await supabase.auth.updateUser({ password: newPassword })
  return error ? { error: error.message } : { success: true }
}