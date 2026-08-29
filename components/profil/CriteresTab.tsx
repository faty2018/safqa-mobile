import { useEffect, useState } from 'react'
import { View, Text, TextInput, Pressable, StyleSheet, ActivityIndicator, Alert } from 'react-native'
import {
  getCriteres, getDomaines, creerCritere, toggleActifCritere, supprimerCritere,
  type AlerteCritere,
} from '../../lib/api/criteres'

export function CriteresTab() {
  const [criteres, setCriteres] = useState<AlerteCritere[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [nom, setNom] = useState('')
  const [motsCles, setMotsCles] = useState('')
  const [montantMin, setMontantMin] = useState('')
  const [montantMax, setMontantMax] = useState('')
  const [creating, setCreating] = useState(false)

  async function charger() {
    setLoading(true)
    setCriteres(await getCriteres())
    setLoading(false)
  }

  useEffect(() => { charger() }, [])

  async function creer() {
    if (!nom.trim()) return
    setCreating(true)
    const res = await creerCritere({
      nom: nom.trim(),
      motsCles: motsCles.split(',').map(s => s.trim()).filter(Boolean),
      domaineIds: [],
      montantMin: montantMin ? Number(montantMin) : null,
      montantMax: montantMax ? Number(montantMax) : null,
      canal: 'email_et_inapp',
    })
    setCreating(false)
    if (res.error) {
      Alert.alert('Erreur', res.error)
      return
    }
    setNom(''); setMotsCles(''); setMontantMin(''); setMontantMax('')
    setShowForm(false)
    charger()
  }

  function onToggle(c: AlerteCritere) {
    setCriteres(prev => prev.map(x => (x.id === c.id ? { ...x, actif: !x.actif } : x)))
    toggleActifCritere(c.id, !c.actif)
  }

  function onSupprimer(id: string) {
    Alert.alert('Supprimer ce critère ?', '', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer', style: 'destructive', onPress: async () => {
          await supprimerCritere(id)
          setCriteres(prev => prev.filter(c => c.id !== id))
        }
      },
    ])
  }

  return (
    <View style={{ gap: 12 }}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.cardTitle}>Mes critères d'alerte</Text>
          <Text style={styles.subtitle}>Recevez une notification pour les nouveaux AOs correspondants.</Text>
        </View>
        <Pressable style={styles.btnSmall} onPress={() => setShowForm(!showForm)}>
          <Text style={styles.btnText}>{showForm ? 'Fermer' : 'Nouveau'}</Text>
        </Pressable>
      </View>

      {showForm && (
        <View style={styles.card}>
          <TextInput style={styles.input} placeholder="Nom du critère" value={nom} onChangeText={setNom} />
          <TextInput
            style={styles.input}
            placeholder="Mots-clés (séparés par virgule)"
            value={motsCles}
            onChangeText={setMotsCles}
          />
          <View style={styles.row2}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="Montant min"
              keyboardType="numeric"
              value={montantMin}
              onChangeText={setMontantMin}
            />
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="Montant max"
              keyboardType="numeric"
              value={montantMax}
              onChangeText={setMontantMax}
            />
          </View>
          <Pressable style={styles.btn} onPress={creer} disabled={creating || !nom.trim()}>
            <Text style={styles.btnText}>{creating ? '...' : 'Créer le critère'}</Text>
          </Pressable>
        </View>
      )}

      {loading ? (
        <ActivityIndicator />
      ) : criteres.length === 0 ? (
        <Text style={styles.empty}>Aucun critère créé pour le moment.</Text>
      ) : (
        <View style={styles.card}>
          {criteres.map(c => (
            <View key={c.id} style={styles.critereRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.critereNom}>{c.nom}</Text>
                <Text style={styles.critereDetail}>
                  {c.motsCles.length > 0 && `${c.motsCles.join(', ')}`}
                  {c.montantMin != null && ` · Min ${c.montantMin.toLocaleString('fr-FR')} DH`}
                  {c.montantMax != null && ` · Max ${c.montantMax.toLocaleString('fr-FR')} DH`}
                </Text>
              </View>
              <Pressable onPress={() => onToggle(c)}>
                <Text style={[styles.statutTxt, { color: c.actif ? '#059669' : '#94a3b8' }]}>
                  {c.actif ? 'Actif' : 'Inactif'}
                </Text>
              </Pressable>
              <Pressable onPress={() => onSupprimer(c.id)}>
                <Text style={styles.remove}>Supprimer</Text>
              </Pressable>
            </View>
          ))}
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  cardTitle: { fontSize: 14, fontWeight: '700', color: '#0f172a' },
  subtitle: { fontSize: 12, color: '#64748b', marginTop: 2, maxWidth: 220 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#e2e8f0', gap: 8 },
  input: { borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 8, padding: 10, fontSize: 14 },
  row2: { flexDirection: 'row', gap: 10 },
  btn: { backgroundColor: '#1E3A5F', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8, alignSelf: 'flex-start' },
  btnSmall: { backgroundColor: '#1E3A5F', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  btnText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  empty: { fontSize: 13, color: '#94a3b8' },
  critereRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  critereNom: { fontSize: 14, fontWeight: '600', color: '#0f172a' },
  critereDetail: { fontSize: 11, color: '#64748b', marginTop: 2 },
  statutTxt: { fontSize: 12, fontWeight: '600' },
  remove: { fontSize: 12, color: '#dc2626', fontWeight: '600' },
})