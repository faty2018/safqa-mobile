import { useEffect, useState } from 'react'
import { View, Text, Pressable, ScrollView, StyleSheet, ActivityIndicator } from 'react-native'
import { getMonProfil, type MonProfil } from '../../lib/api/compte'
import { MonCompteTab } from '../../components/profil/MonCompteTab'
import { EntrepriseTab } from '../../components/profil/EntrepriseTab'
import { EquipeTab } from '../../components/profil/EquipeTab'
import { CriteresTab } from '../../components/profil/CriteresTab'
import { supabase } from '../../lib/supabase'
import { SafeAreaView } from 'react-native-safe-area-context'

type TabKey = 'compte' | 'entreprise' | 'equipe' | 'alertes'

export default function ProfilScreen() {
  const [profil, setProfil] = useState<MonProfil | null>(null)
  const [loading, setLoading] = useState(true)
  const [active, setActive] = useState<TabKey>('compte')

  useEffect(() => {
    getMonProfil().then(data => {
      setProfil(data)
      setLoading(false)
    })
  }, [])

  if (loading) return <ActivityIndicator style={{ flex: 1 }} />
  if (!profil) return <View style={styles.center}><Text>Profil introuvable</Text></View>

  const isAdmin = profil.role === 'administrateur'

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'compte', label: 'Mon compte' },
    { key: 'entreprise', label: 'Entreprise' },
    ...(isAdmin ? [{ key: 'equipe' as TabKey, label: 'Équipe' }] : []),
    { key: 'alertes', label: 'Alertes' },
  ]

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Paramètres</Text>
        <Pressable onPress={() => supabase.auth.signOut()}>
          <Text style={styles.logout}>Déconnexion</Text>
        </Pressable>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsRow}>
        {tabs.map(tab => (
          <Pressable key={tab.key} onPress={() => setActive(tab.key)} style={[styles.tab, active === tab.key && styles.tabActive]}>
            <Text style={[styles.tabText, active === tab.key && styles.tabTextActive]}>{tab.label}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView contentContainerStyle={styles.content}>
        {active === 'compte' && <MonCompteTab profil={profil} />}
        {active === 'entreprise' && <EntrepriseTab entrepriseId={profil.entrepriseId} isAdmin={isAdmin} />}
        {active === 'equipe' && isAdmin && <EquipeTab entrepriseId={profil.entrepriseId} currentUserId={profil.id} />}
        {active === 'alertes' && <CriteresTab />}
      </ScrollView>
   </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, paddingBottom: 8 },
  title: { fontSize: 18, fontWeight: '700', color: '#1E3A5F' },
  logout: { fontSize: 13, color: '#dc2626', fontWeight: '600' },
  tabsRow: { paddingHorizontal: 16, marginBottom: 8, flexGrow: 0 },
  tab: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: '#fff', borderWidth: 1, borderColor: '#e2e8f0', marginRight: 8 },
  tabActive: { backgroundColor: '#1E3A5F', borderColor: '#1E3A5F' },
  tabText: { fontSize: 13, color: '#475569' },
  tabTextActive: { color: '#fff', fontWeight: '600' },
  content: { padding: 16, paddingTop: 4 },
})