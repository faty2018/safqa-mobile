import { useState, useCallback } from 'react'
import { View, Text, FlatList, Pressable, StyleSheet, ActivityIndicator } from 'react-native'
import { router, useFocusEffect } from 'expo-router'
import { listerMesReponses, type ReponseListItem } from '../../lib/api/reponses'
import { SafeAreaView } from 'react-native-safe-area-context'

const STATUT_LABELS: Record<string, string> = {
  brouillon: 'Brouillon',
  en_revision: 'En révision',
  soumis: 'Soumis',
}

const STATUT_COLORS: Record<string, { bg: string; text: string }> = {
  brouillon: { bg: '#f1f5f9', text: '#475569' },
  en_revision: { bg: '#fffbeb', text: '#92400e' },
  soumis: { bg: '#ecfdf5', text: '#047857' },
}

export default function ReponsesScreen() {
  const [reponses, setReponses] = useState<ReponseListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function charger() {
    setLoading(true)
    const res = await listerMesReponses()
    if (res.error) setError(res.error)
    else setReponses(res.data ?? [])
    setLoading(false)
  }

  useFocusEffect(useCallback(() => { charger() }, []))

  return (
   <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Réponses aux appels d'offres</Text>
        <Text style={styles.subtitle}>Suivez l'avancement de vos soumissions.</Text>
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} />
      ) : error ? (
        <Text style={styles.errorText}>Erreur : {error}</Text>
      ) : reponses.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>
            Aucune réponse en cours. Générez-en une depuis la fiche d'un appel d'offres.
          </Text>
        </View>
      ) : (
        <FlatList
          data={reponses}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const statutStyle = STATUT_COLORS[item.statut] ?? STATUT_COLORS.brouillon
            return (
              <Pressable style={styles.card} onPress={() => router.push(`/reponses/${item.id}`)}>
                <Text style={styles.cardTitre} numberOfLines={2}>{item.aoIntitule}</Text>
                <View style={styles.cardFooter}>
                  <View style={[styles.badge, { backgroundColor: statutStyle.bg }]}>
                    <Text style={[styles.badgeText, { color: statutStyle.text }]}>
                      {STATUT_LABELS[item.statut] ?? item.statut}
                    </Text>
                  </View>
                  <Text style={styles.dateText}>
                    Modifié le {new Date(item.updatedAt).toLocaleDateString('fr-FR')}
                  </Text>
                </View>
                {item.aoDateLimite && (
                  <Text style={styles.deadline}>
                    Échéance : {new Date(item.aoDateLimite).toLocaleDateString('fr-FR')}
                  </Text>
                )}
              </Pressable>
            )
          }}
        />
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { padding: 16, paddingBottom: 8 },
  title: { fontSize: 18, fontWeight: '700', color: '#1E3A5F' },
  subtitle: { fontSize: 13, color: '#64748b', marginTop: 2 },
  errorText: { color: '#dc2626', padding: 16 },
  empty: { padding: 20 },
  emptyText: { fontSize: 13, color: '#94a3b8' },
  list: { paddingHorizontal: 16, paddingBottom: 20 },
  card: { backgroundColor: '#fff', borderRadius: 10, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: '#eef2f6' },
  cardTitre: { fontSize: 14, fontWeight: '600', color: '#1E3A5F', marginBottom: 8 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12 },
  badgeText: { fontSize: 11, fontWeight: '600' },
  dateText: { fontSize: 11, color: '#94a3b8' },
  deadline: { fontSize: 12, color: '#b45309', marginTop: 6, fontWeight: '600' },
})