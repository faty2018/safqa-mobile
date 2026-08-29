import { useState } from 'react'
import { View, Pressable, Text, ActivityIndicator, Alert, StyleSheet } from 'react-native'
import { Sparkles } from 'lucide-react-native'
import { router } from 'expo-router'
import { genererReponse } from '../lib/api/reponses'


export function GenererReponseButton({ aoId }: { aoId: string }) {
  const [loading, setLoading] = useState(false)

  async function lancer(forcer = false) {
    setLoading(true)
    const res = await genererReponse(aoId, forcer)
    setLoading(false)

    if (res?.existeDeja) {
      Alert.alert(
        'Réponse existante',
        'Une réponse existe déjà pour cet AO. La régénérer écrasera le contenu actuel. Continuer ?',
        [
          { text: 'Annuler', style: 'cancel' },
          { text: 'Régénérer', style: 'destructive', onPress: () => lancer(true) },
        ]
      )
      return
    }

    if (res?.error) {
      Alert.alert('Erreur', res.error)
      return
    }

    if (res?.reponseId) {
      router.push(`/reponses/${res.reponseId}`)
    }
  }

  return (
    <Pressable style={styles.btn} onPress={() => lancer(false)} disabled={loading}>
      {loading ? <ActivityIndicator color="#fff" size={15} /> : <Sparkles size={15} color="#fff" />}
      <Text style={styles.text}>{loading ? 'Génération en cours...' : "Générer une réponse avec l'IA"}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  btn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#1E3A5F', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 10, justifyContent: 'center' },
  text: { color: '#fff', fontWeight: '600', fontSize: 14 },
})