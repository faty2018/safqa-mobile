import { supabase } from '../supabase'

const API_BASE_URL = process.env.EXPO_PUBLIC_WEB_API_URL!

export type Membre = {
  id: string
  nom: string
  email: string
  role: 'administrateur' | 'bid_manager' | 'analyste'
}

export async function listerMembres(entrepriseId: string): Promise<Membre[]> {
  const { data, error } = await supabase
    .from('utilisateurs')
    .select('*')
    .eq('entreprise_id', entrepriseId)

  if (error) return []
  return (data ?? []).map((m: any) => ({ id: m.id, nom: m.nom, email: m.email, role: m.role }))
}

export async function changerRoleMembre(utilisateurId: string, nouveauRole: string) {
  const { error } = await supabase.rpc('changer_role_membre', {
    p_utilisateur_id: utilisateurId,
    p_nouveau_role: nouveauRole,
  })
  return error ? { error: error.message } : { success: true }
}

export async function retirerMembre(utilisateurId: string) {
  const { error } = await supabase.from('utilisateurs').delete().eq('id', utilisateurId)
  return error ? { error: error.message } : { success: true }
}

export async function inviterMembre(email: string, role: string, entrepriseId: string) {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return { error: 'Non authentifié' }

  const res = await fetch(`${API_BASE_URL}/api/mobile/membres/inviter`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({ email, role, entrepriseId }),
  })

  const text = await res.text()
  if (!res.ok) {
    try {
      return { error: JSON.parse(text).error ?? 'Erreur' }
    } catch {
      return { error: 'Erreur lors de l\'invitation' }
    }
  }
  return JSON.parse(text)
}