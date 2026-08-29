import { supabase } from '../supabase'
import { NotificationAlerte } from '../types'



function mapNotification(row: any): NotificationAlerte {
  return {
    id: row.id,
    utilisateurId: row.utilisateur_id,
    aoId: row.ao_id,
    type: row.type,
    alerteCritereId: row.alerte_critere_id,
    titre: row.titre,
    message: row.message,
    dateLimiteOffre: row.date_limite_offre,
    lu: row.lu,
    emailEnvoye: row.email_envoye,
    createdAt: row.created_at,
  }
}

export async function getNotifications(): Promise<NotificationAlerte[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) {
    console.error('Erreur getNotifications:', error)
    return []
  }
  return (data ?? []).map(mapNotification)
}

export async function getNombreNotificationsNonLues(): Promise<number> {
  const { count, error } = await supabase
    .from('notifications')
    .select('id', { count: 'exact', head: true })
    .eq('lu', false)

  if (error) {
    console.error('Erreur getNombreNotificationsNonLues:', error)
    return 0
  }
  return count ?? 0
}

export async function marquerNotificationLue(id: string) {
  const { error } = await supabase.from('notifications').update({ lu: true }).eq('id', id)
  if (error) return { success: false }
  return { success: true }
}

export async function marquerToutesLues() {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { success: false }

  const { error } = await supabase
    .from('notifications')
    .update({ lu: true })
    .eq('utilisateur_id', user.id)
    .eq('lu', false)

  if (error) return { success: false }
  return { success: true }
}