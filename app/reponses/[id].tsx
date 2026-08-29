import { useEffect, useState } from 'react'
import { View, Text, ScrollView, ActivityIndicator, Pressable, StyleSheet } from 'react-native'
import { useLocalSearchParams, router } from 'expo-router'
import { ChevronLeft } from 'lucide-react-native'
import { getReponseDetail, type ReponseDetail } from '../../lib/api/reponses'
import { ReponseEditor } from '../../components/ReponseEditor'
import { SafeAreaView } from 'react-native-safe-area-context'


export default function ReponseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const [reponse, setReponse] = useState<ReponseDetail | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getReponseDetail(id).then(data => {
      setReponse(data)
      setLoading(false)
    })
  }, [id])

  if (loading) return <ActivityIndicator style={{ flex: 1 }} />

  if (!reponse) {
    return (
      <View style={styles.center}>
        <Text>Réponse introuvable</Text>
      </View>
    )
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <Pressable onPress={() => router.back()} style={styles.retour}>
        <ChevronLeft size={16} color="#64748b" />
        <Text style={styles.retourText}>Retour</Text>
      </Pressable>

      <Text style={styles.reference}>{reponse.aoReference}</Text>
      <Text style={styles.titre}>{reponse.aoIntitule}</Text>

      <View style={{ marginTop: 16 }}>
        <ReponseEditor
          reponseId={reponse.id}
          sectionsInitiales={reponse.sections}
          statut={reponse.statut}
          aoReference={reponse.aoReference}
          aoIntitule={reponse.aoIntitule}
        />
      </View>
    </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  retour: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 16 },
  retourText: { fontSize: 13, color: '#64748b' },
  reference: { fontSize: 11, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 0.5 },
  titre: { fontSize: 18, fontWeight: '700', color: '#0f172a', marginTop: 2 },
})