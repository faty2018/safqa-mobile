import { supabase } from '../supabase'

export type AlerteCritere = {
  id: string
  nom: string
  motsCles: string[]
  domaineIds: string[]
  montantMin: number | null
  montantMax: number | null
  canal: 'email' | 'inapp' | 'email_et_inapp'
  actif: boolean
}

function mapCritere(row: any): AlerteCritere {
  return {
    id: row.id,
    nom: row.nom,
    motsCles: row.mots_cles ?? [],
    domaineIds: row.domaine_ids ?? [],
    montantMin: row.montant_min,
    montantMax: row.montant_max,
    canal: row.canal,
    actif: row.actif,
  }
}

export async function getCriteres(): Promise<AlerteCritere[]> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  const { data, error } = await supabase
    .from('alertes_criteres')
    .select('*')
    .eq('utilisateur_id', user.id)
    .order('created_at', { ascending: false })

  if (error) return []
  return (data ?? []).map(mapCritere)
}

export async function getDomaines(): Promise<{ id: string; nom: string }[]> {
  const { data, error } = await supabase.from('domaines').select('id, nom').order('nom')
  return error ? [] : (data ?? [])
}

export async function creerCritere(payload: {
  nom: string
  motsCles: string[]
  domaineIds: string[]
  montantMin: number | null
  montantMax: number | null
  canal: 'email' | 'inapp' | 'email_et_inapp'
}) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Non authentifié' }

  const { data: profile } = await supabase
    .from('utilisateurs')
    .select('entreprise_id')
    .eq('id', user.id)
    .single()

  if (!profile) return { error: 'Profil introuvable' }

  const { error } = await supabase.from('alertes_criteres').insert({
    entreprise_id: profile.entreprise_id,
    utilisateur_id: user.id,
    nom: payload.nom,
    mots_cles: payload.motsCles,
    domaine_ids: payload.domaineIds,
    montant_min: payload.montantMin,
    montant_max: payload.montantMax,
    canal: payload.canal,
    actif: true,
  })

  return error ? { error: error.message } : { success: true }
}

export async function toggleActifCritere(id: string, actif: boolean) {
  const { error } = await supabase.from('alertes_criteres').update({ actif }).eq('id', id)
  return error ? { success: false } : { success: true }
}

export async function supprimerCritere(id: string) {
  const { error } = await supabase.from('alertes_criteres').delete().eq('id', id)
  return error ? { success: false } : { success: true }
}