import { View, Text, Pressable, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import { router } from 'expo-router'

export default function Accueil() {
  return (
    <LinearGradient colors={['#1E3A5F', '#0F2A4A']} style={{ flex: 1 }}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={styles.content}>
          <Text style={styles.label}>SAFQA</Text>
          <Text style={styles.title}>La veille des marchés publics, automatisée pour vous.</Text>
          <Text style={styles.subtitle}>
            Safqa surveille en continu les appels d'offres marocains et vous alerte dès qu'une
            opportunité correspond à votre secteur.
          </Text>

          <View style={styles.features}>
            {[
              'Collecte automatique quotidienne',
              "Filtrage par secteur d'activité",
              'Analyse et assistance à la réponse',
            ].map(item => (
              <View key={item} style={styles.featureRow}>
                <View style={styles.dot} />
                <Text style={styles.featureText}>{item}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable style={styles.primaryBtn} onPress={() => router.push('/(auth)/login')}>
            <Text style={styles.primaryBtnText}>Se connecter</Text>
          </Pressable>
          <Pressable style={styles.secondaryBtn} onPress={() => router.push('/(auth)/signup')}>
            <Text style={styles.secondaryBtnText}>Créer un compte</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, justifyContent: 'space-between' },
  content: { paddingHorizontal: 28, paddingTop: 60 },
  label: {
    color: 'rgba(255,255,255,0.6)', fontSize: 13, fontWeight: '700',
    letterSpacing: 3, marginBottom: 20,
  },
  title: { color: '#fff', fontSize: 30, fontWeight: '700', lineHeight: 38, marginBottom: 16 },
  subtitle: { color: 'rgba(255,255,255,0.75)', fontSize: 14, lineHeight: 21 },
  features: { marginTop: 36, gap: 12 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#4A90D9' },
  featureText: { color: 'rgba(255,255,255,0.85)', fontSize: 14 },
  actions: { paddingHorizontal: 28, paddingBottom: 24, gap: 10 },
  primaryBtn: { backgroundColor: '#fff', borderRadius: 12, paddingVertical: 15, alignItems: 'center' },
  primaryBtnText: { color: '#1E3A5F', fontSize: 15, fontWeight: '700' },
  secondaryBtn: {
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.3)', borderRadius: 12,
    paddingVertical: 15, alignItems: 'center',
  },
  secondaryBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
})