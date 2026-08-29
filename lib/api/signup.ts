import { supabase } from '../supabase'

export type SignupForm = {
  raisonSociale: string
  ice: string
  nomAdmin: string
  emailAdmin: string
  motDePasse: string
}

export async function signup(form: SignupForm) {
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: form.emailAdmin,
    password: form.motDePasse,
  })

  if (authError) return { error: authError.message }
  if (!authData.user) return { error: 'Erreur lors de la création du compte.' }

  const { error: rpcError } = await supabase.rpc('create_entreprise_et_admin', {
    p_raison_sociale: form.raisonSociale,
    p_ice: form.ice,
    p_nom_admin: form.nomAdmin,
    p_email_admin: form.emailAdmin,
    p_user_id: authData.user.id,
  })

  if (rpcError) return { error: rpcError.message }
  return { success: true }
}