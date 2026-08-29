import { supabase } from '../supabase'

export type ReferenceMarche = {
  id: string
  nom_marche: string
  client: string
  annee: string
  montant: string
  description: string
}

export type EntrepriseProfil = {
  id: string
  raisonSociale: string
  description: string
  secteursActivite: string
  effectif: string
  anneesExperience: string
  moyensMateriels: string
  certifications: string
  references: ReferenceMarche[]
}

export async function getEntrepriseProfil(entrepriseId: string): Promise<EntrepriseProfil | null> {
  const { data: entreprise, error } = await supabase
    .from('entreprises')
    .select('*, entreprise_profils(*)')
    .eq('id', entrepriseId)
    .single()

  if (error || !entreprise) return null

  const profil = Array.isArray(entreprise.entreprise_profils)
    ? entreprise.entreprise_profils[0]
    : entreprise.entreprise_profils ?? {}

  return {
    id: entreprise.id,
    raisonSociale: entreprise.raison_sociale ?? '',
    description: profil?.description ?? '',
    secteursActivite: (profil?.secteurs_activite ?? []).join(', '),
    effectif: profil?.effectif ? String(profil.effectif) : '',
    anneesExperience: profil?.annees_experience ? String(profil.annees_experience) : '',
    moyensMateriels: profil?.moyens_materiels ?? '',
    certifications: (profil?.certifications ?? []).join(', '),
    references: (profil?.references_marches ?? []).map((r: any) => ({
      id: r.id ?? String(Math.random()),
      nom_marche: r.nom_marche ?? '',
      client: r.client ?? '',
      annee: r.annee ? String(r.annee) : '',
      montant: r.montant ? String(r.montant) : '',
      description: r.description ?? '',
    })),
  }
}

export async function saveEntrepriseProfil(
  entrepriseId: string,
  form: {
    description: string
    secteursActivite: string
    effectif: string
    anneesExperience: string
    moyensMateriels: string
    certifications: string
  },
  references: ReferenceMarche[]
) {
  const payload = {
    entreprise_id: entrepriseId,
    description: form.description,
    secteurs_activite: form.secteursActivite.split(',').map(s => s.trim()).filter(Boolean),
    effectif: form.effectif ? Number(form.effectif) : null,
    annees_experience: form.anneesExperience ? Number(form.anneesExperience) : null,
    moyens_materiels: form.moyensMateriels,
    certifications: form.certifications.split(',').map(s => s.trim()).filter(Boolean),
    references_marches: references
      .filter(r => r.nom_marche.trim() || r.client.trim())
      .map(r => ({
        id: r.id,
        nom_marche: r.nom_marche.trim(),
        client: r.client.trim(),
        annee: r.annee ? Number(r.annee) : null,
        montant: r.montant ? Number(r.montant) : null,
        description: r.description.trim(),
      })),
    updated_at: new Date().toISOString(),
  }

  const { error } = await supabase
    .from('entreprise_profils')
    .upsert(payload, { onConflict: 'entreprise_id' })

  return error ? { error: 'Erreur — vérifiez vos droits' } : { success: true }
}