import { supabase } from '../supabase'

// Remplace par l'URL de ton déploiement Next.js (Vercel, etc.)
const API_BASE_URL = process.env.EXPO_PUBLIC_WEB_API_URL!

export async function genererReponse(aoId: string, forcerRegeneration = false) {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return { error: 'Non authentifié' }

  const res = await fetch(`${API_BASE_URL}/api/mobile/reponses/generer`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({ aoId, forcerRegeneration }),
  })

  const text = await res.text()
  console.log('REPONSE BRUTE API:', res.status, text)

  if (!res.ok) return { error: 'Erreur lors de la génération' }
  return JSON.parse(text)
}

export type Section = { titre: string; contenu: string }

export type ReponseListItem = {
  id: string
  statut: string
  updatedAt: string
  aoIntitule: string
  aoDateLimite: string | null
}

export async function listerMesReponses(): Promise<{ data?: ReponseListItem[]; error?: string }> {
  const { data, error } = await supabase
    .from('reponses')
    .select(`
      id,
      statut,
      updated_at,
      ao_id,
      ao:ao_id ( intitule, date_limite_remise_plis )
    `)


  if (error) return { error: error.message }

  const mapped: ReponseListItem[] = (data ?? []).map((r: any) => {
    const ao = Array.isArray(r.ao) ? r.ao[0] : r.ao
    return {
      id: r.id,
      statut: r.statut,
      updatedAt: r.updated_at,
      aoIntitule: ao?.intitule ?? 'AO inconnu',
      aoDateLimite: ao?.date_limite_remise_plis ?? null,
    }
  })

  return { data: mapped }
}

export type ReponseDetail = {
  id: string
  statut: string
  sections: Section[]
  aoReference: string
  aoIntitule: string
}

export async function getReponseDetail(id: string): Promise<ReponseDetail | null> {
  const { data, error } = await supabase
    .from('reponses')
    .select('id, trame_json, statut, ao_id, ao:ao_id ( intitule, reference, acheteur_public )')
    .eq('id', id)
    .single()

  if (error || !data) return null

  const ao = Array.isArray(data.ao) ? data.ao[0] : data.ao
  const trame = data.trame_json as { sections: Section[] } | null

  return {
    id: data.id,
    statut: data.statut,
    sections: trame?.sections ?? [],
    aoReference: ao?.reference ?? '',
    aoIntitule: ao?.intitule ?? '',
  }
}

export async function sauvegarderReponse(reponseId: string, sections: Section[]) {
  const { error } = await supabase
    .from('reponses')
    .update({
      trame_json: { sections },
      statut: 'brouillon',
      modifie_le: new Date().toISOString(),
    })
    .eq('id', reponseId)

  if (error) return { error: error.message }
  return { success: true }
}