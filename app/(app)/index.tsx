import { useState, useCallback } from 'react'
import { View, TextInput, FlatList, StyleSheet, Text, ActivityIndicator, Pressable } from 'react-native'
import { router, useFocusEffect } from 'expo-router'
import { listerAOs, getSuivisIds, type AORow } from '../../lib/api/ao'
import { AOCard } from '../../components/AOCard'
import { TenderStatus } from '../../lib/types'
import { SafeAreaView } from 'react-native-safe-area-context'


const CATEGORIES = ['Travaux', 'Fournitures', 'Services']
const STATUTS: { key: TenderStatus | ''; label: string }[] = [
  { key: '', label: 'Tous' },
  { key: 'nouveau', label: 'Nouveau' },
  { key: 'en_cours', label: 'En cours' },
  { key: 'cloture', label: 'Clôturé' },
]

export default function Dashboard() {
  const [aos, setAos] = useState<AORow[]>([])
  const [suivisIds, setSuivisIds] = useState<Set<string>>(new Set())
  const [search, setSearch] = useState('')
  const [categorie, setCategorie] = useState('')
  const [statut, setStatut] = useState<TenderStatus | ''>('')
  const [page, setPage] = useState(0)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)

  async function charger(reset: boolean) {
    const currentPage = reset ? 0 : page
    if (reset) setLoading(true)
    else setLoadingMore(true)

    const [{ data, count }, suivis] = await Promise.all([
      listerAOs({ q: search || undefined, categorie, statut }, currentPage),
      reset ? getSuivisIds() : Promise.resolve(null),
    ])

    setAos(prev => (reset ? data : [...prev, ...data]))
    setTotal(count)
    if (suivis) setSuivisIds(suivis)
    setPage(currentPage + 1)
    setLoading(false)
    setLoadingMore(false)
  }

  useFocusEffect(useCallback(() => { charger(true) }, [search, categorie, statut]))

  function onEndReached() {
    if (!loadingMore && aos.length < total) charger(false)
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <TextInput
        style={styles.search}
        placeholder="Intitulé, acheteur..."
        value={search}
        onChangeText={setSearch}
        onSubmitEditing={() => charger(true)}
      />

      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipsRow}
        data={[{ key: '', label: 'Toutes' }, ...CATEGORIES.map(c => ({ key: c, label: c }))]}
        keyExtractor={i => i.key}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => setCategorie(item.key)}
            style={[styles.chip, categorie === item.key && styles.chipActive]}
          >
            <Text style={[styles.chipText, categorie === item.key && styles.chipTextActive]}>{item.label}</Text>
          </Pressable>
        )}
      />

      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipsRow}
        data={STATUTS}
        keyExtractor={i => i.key || 'tous'}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => setStatut(item.key)}
            style={[styles.chip, statut === item.key && styles.chipActive]}
          >
            <Text style={[styles.chipText, statut === item.key && styles.chipTextActive]}>{item.label}</Text>
          </Pressable>
        )}
      />

      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={aos}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          onEndReachedThreshold={0.4}
          onEndReached={onEndReached}
          ListEmptyComponent={<Text style={styles.empty}>Aucun AO trouvé</Text>}
          ListFooterComponent={loadingMore ? <ActivityIndicator style={{ marginVertical: 12 }} /> : null}
          renderItem={({ item }) => (
            <AOCard
              ao={item}
              suivi={suivisIds.has(item.id)}
              onPress={() => router.push(`/ao/${item.id}`)}
            />
          )}
        />
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', paddingTop: 12 },
  search: { marginHorizontal: 16, backgroundColor: '#fff', borderRadius: 10, borderWidth: 1, borderColor: '#e2e8f0', padding: 12, marginBottom: 8 },
  chipsRow: { paddingHorizontal: 16, marginBottom: 8, flexGrow: 0 },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: '#fff', borderWidth: 1, borderColor: '#e2e8f0', marginRight: 8 },
  chipActive: { backgroundColor: '#1E3A5F', borderColor: '#1E3A5F' },
  chipText: { fontSize: 13, color: '#475569' },
  chipTextActive: { color: '#fff', fontWeight: '600' },
  list: { paddingHorizontal: 16, paddingBottom: 20 },
  empty: { textAlign: 'center', color: '#94a3b8', marginTop: 40 },
})