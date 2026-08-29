import { supabase } from '../supabase'
import { TenderStatus } from '../types'
import { AO } from '../types'


export type AORow = AO & { categorieNom?: string }

function mapAO(row: any): AORow {
  return {
    id: row.id,
    reference: row.reference,
    intitule: row.intitule,
    objet: row.objet,
    acheteurPublic: row.acheteur_public,
    montantEstime: row.montant_estime,
    dateLimiteRemisePlis: row.date_limite_remise_plis,
    lienSource: row.lien_source,
    createdAt: row.created_at,
    statutAnalyse: row.statut_analyse,
    categorieNom: row.ao_domaines?.[0]?.domaines?.nom,
  }
}

export type AOFilters = {
  q?: string
  categorie?: string
  statut?: TenderStatus | ''
}

const PAGE_SIZE = 10

export async function listerAOs(filters: AOFilters, page: number) {
  const selectFields = filters.categorie
    ? 'id, reference, intitule, objet, acheteur_public, montant_estime, date_limite_remise_plis, lien_source, created_at, statut_analyse, ao_domaines!inner(domaines!inner(nom))'
    : 'id, reference, intitule, objet, acheteur_public, montant_estime, date_limite_remise_plis, lien_source, created_at, statut_analyse'

  let query = supabase.from('ao').select(selectFields, { count: 'exact' })

  if (filters.q) {
    query = query.or(`intitule.ilike.%${filters.q}%,acheteur_public.ilike.%${filters.q}%`)
  }
  if (filters.categorie) {
    query = query.eq('ao_domaines.domaines.nom', filters.categorie)
  }

  const now = new Date()
  const dans7Jours = new Date(now.getTime() + 7 * 86_400_000)
  if (filters.statut === 'cloture') {
    query = query.lt('date_limite_remise_plis', now.toISOString())
  } else if (filters.statut === 'en_cours') {
    query = query
      .gte('date_limite_remise_plis', now.toISOString())
      .lte('date_limite_remise_plis', dans7Jours.toISOString())
  } else if (filters.statut === 'nouveau') {
    query = query.or(
      `date_limite_remise_plis.gt.${dans7Jours.toISOString()},date_limite_remise_plis.is.null`
    )
  }

  const from = page * PAGE_SIZE
  const to = from + PAGE_SIZE - 1

  const { data, error, count } = await query
    .order('date_limite_remise_plis', { ascending: true, nullsFirst: false })
    .range(from, to)

  if (error) {
    console.error('Erreur listerAOs:', error)
    return { data: [] as AORow[], count: 0 }
  }
  return { data: (data ?? []).map(mapAO), count: count ?? 0 }
}

export async function getSuivisIds(): Promise<Set<string>> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return new Set()

  const { data: profile } = await supabase
    .from('utilisateurs')
    .select('entreprise_id')
    .eq('id', user.id)
    .single()

  if (!profile?.entreprise_id) return new Set()

  const { data: suivis } = await supabase
    .from('ao_suivis')
    .select('ao_id')
    .eq('entreprise_id', profile.entreprise_id)

  return new Set((suivis ?? []).map(s => s.ao_id))
}

export type AnalyseJSON = {
  resume?: string
  exigences_cles?: string[]
  montant_estime?: string | null
  delai_execution?: string | null
  score_complexite?: 'faible' | 'moyen' | 'eleve'
  dates_importantes?: string[]
}

export type AODetail = AORow & {
  analyseResume: string | null
  analyseJson: AnalyseJSON | null
}

export async function getAODetail(id: string): Promise<AODetail | null> {
  const { data, error } = await supabase
    .from('ao')
    .select('id, reference, intitule, objet, acheteur_public, montant_estime, date_limite_remise_plis, lien_source, statut_analyse, analyse_resume, analyse_json')
    .eq('id', id)
    .single()

  if (error || !data) {
    console.error('Erreur getAODetail:', error)
    return null
  }

  return {
    id: data.id,
    reference: data.reference,
    intitule: data.intitule,
    objet: data.objet,
    acheteurPublic: data.acheteur_public,
    montantEstime: data.montant_estime,
    dateLimiteRemisePlis: data.date_limite_remise_plis,
    lienSource: data.lien_source,
    createdAt: '',
    statutAnalyse: data.statut_analyse,
    analyseResume: data.analyse_resume,
    analyseJson: data.analyse_json,
  }
}