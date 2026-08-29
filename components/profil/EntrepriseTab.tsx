import { useEffect, useState } from 'react'
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, ActivityIndicator } from 'react-native'
import {
  getEntrepriseProfil,
  saveEntrepriseProfil,
  type EntrepriseProfil,
  type ReferenceMarche,
} from '../../lib/api/entreprise'

function nouvelleReference(): ReferenceMarche {
  return { id: String(Math.random()), nom_marche: '', client: '', annee: '', montant: '', description: '' }
}

export function EntrepriseTab({ entrepriseId, isAdmin }: { entrepriseId: string; isAdmin: boolean }) {
  const [profil, setProfil] = useState<EntrepriseProfil | null>(null)
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({
    description: '', secteursActivite: '', effectif: '', anneesExperience: '', moyensMateriels: '', certifications: '',
  })
  const [references, setReferences] = useState<ReferenceMarche[]>([])
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    getEntrepriseProfil(entrepriseId).then(data => {
      if (data) {
        setProfil(data)
        setForm({
          description: data.description,
          secteursActivite: data.secteursActivite,
          effectif: data.effectif,
          anneesExperience: data.anneesExperience,
          moyensMateriels: data.moyensMateriels,
          certifications: data.certifications,
        })
        setReferences(data.references)
      }
      setLoading(false)
    })
  }, [entrepriseId])

  function modifierRef(id: string, champ: keyof ReferenceMarche, valeur: string) {
    setReferences(prev => prev.map(r => (r.id === id ? { ...r, [champ]: valeur } : r)))
  }

  async function save() {
    setSaving(true)
    setMessage(null)
    const res = await saveEntrepriseProfil(entrepriseId, form, references)
    setSaving(false)
    setMessage(res.error ?? 'Enregistré ✓')
  }

  if (loading) return <ActivityIndicator style={{ marginTop: 40 }} />
  if (!profil) return <Text>Profil introuvable</Text>

  const disabled = !isAdmin

  return (
    <View style={{ gap: 12 }}>
      {disabled && (
        <View style={styles.warnBox}>
          <Text style={styles.warnText}>Seul un administrateur peut modifier le profil entreprise.</Text>
        </View>
      )}

      <View style={styles.card}>
        <Text style={styles.label}>Raison sociale</Text>
        <TextInput style={[styles.input, styles.inputDisabled]} value={profil.raisonSociale} editable={false} />

        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, styles.textarea, disabled && styles.inputDisabled]}
          value={form.description}
          editable={!disabled}
          multiline
          onChangeText={t => setForm({ ...form, description: t })}
        />

        <View style={styles.row2}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Effectif</Text>
            <TextInput
              style={[styles.input, disabled && styles.inputDisabled]}
              value={form.effectif}
              editable={!disabled}
              keyboardType="numeric"
              onChangeText={t => setForm({ ...form, effectif: t })}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Années d'expérience</Text>
            <TextInput
              style={[styles.input, disabled && styles.inputDisabled]}
              value={form.anneesExperience}
              editable={!disabled}
              keyboardType="numeric"
              onChangeText={t => setForm({ ...form, anneesExperience: t })}
            />
          </View>
        </View>

        <Text style={styles.label}>Secteurs d'activité (séparés par virgule)</Text>
        <TextInput
          style={[styles.input, disabled && styles.inputDisabled]}
          value={form.secteursActivite}
          editable={!disabled}
          onChangeText={t => setForm({ ...form, secteursActivite: t })}
        />

        <Text style={styles.label}>Certifications (séparées par virgule)</Text>
        <TextInput
          style={[styles.input, disabled && styles.inputDisabled]}
          value={form.certifications}
          editable={!disabled}
          onChangeText={t => setForm({ ...form, certifications: t })}
        />

        <Text style={styles.label}>Moyens matériels</Text>
        <TextInput
          style={[styles.input, styles.textarea, disabled && styles.inputDisabled]}
          value={form.moyensMateriels}
          editable={!disabled}
          multiline
          onChangeText={t => setForm({ ...form, moyensMateriels: t })}
        />
      </View>

      <View style={styles.card}>
        <View style={styles.refHeader}>
          <Text style={styles.cardTitle}>Références marchés</Text>
          {!disabled && (
            <Pressable onPress={() => setReferences(prev => [...prev, nouvelleReference()])}>
              <Text style={styles.link}>+ Ajouter</Text>
            </Pressable>
          )}
        </View>

        {references.length === 0 && <Text style={styles.empty}>Aucune référence renseignée.</Text>}

        {references.map((ref, idx) => (
          <View key={ref.id} style={styles.refCard}>
            <View style={styles.refCardHeader}>
              <Text style={styles.refLabel}>Référence {idx + 1}</Text>
              {!disabled && (
                <Pressable onPress={() => setReferences(prev => prev.filter(r => r.id !== ref.id))}>
                  <Text style={styles.remove}>Retirer</Text>
                </Pressable>
              )}
            </View>
            <TextInput
              style={[styles.input, disabled && styles.inputDisabled]}
              placeholder="Nom du marché"
              value={ref.nom_marche}
              editable={!disabled}
              onChangeText={t => modifierRef(ref.id, 'nom_marche', t)}
            />
            <TextInput
              style={[styles.input, disabled && styles.inputDisabled]}
              placeholder="Client"
              value={ref.client}
              editable={!disabled}
              onChangeText={t => modifierRef(ref.id, 'client', t)}
            />
            <View style={styles.row2}>
              <TextInput
                style={[styles.input, { flex: 1 }, disabled && styles.inputDisabled]}
                placeholder="Année"
                value={ref.annee}
                editable={!disabled}
                keyboardType="numeric"
                onChangeText={t => modifierRef(ref.id, 'annee', t)}
              />
              <TextInput
                style={[styles.input, { flex: 1 }, disabled && styles.inputDisabled]}
                placeholder="Montant (MAD)"
                value={ref.montant}
                editable={!disabled}
                keyboardType="numeric"
                onChangeText={t => modifierRef(ref.id, 'montant', t)}
              />
            </View>
            <TextInput
              style={[styles.input, styles.textarea, disabled && styles.inputDisabled]}
              placeholder="Description"
              value={ref.description}
              editable={!disabled}
              multiline
              onChangeText={t => modifierRef(ref.id, 'description', t)}
            />
          </View>
        ))}
      </View>

      {!disabled && (
        <View style={styles.actionRow}>
          <Pressable style={styles.btn} onPress={save} disabled={saving}>
            <Text style={styles.btnText}>{saving ? 'Enregistrement...' : 'Enregistrer'}</Text>
          </Pressable>
          {message && <Text style={styles.msg}>{message}</Text>}
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#e2e8f0', gap: 4 },
  cardTitle: { fontSize: 14, fontWeight: '700', color: '#0f172a' },
  label: { fontSize: 12, color: '#64748b', marginBottom: 4, marginTop: 10 },
  input: { borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 8, padding: 10, fontSize: 14, marginBottom: 4 },
  inputDisabled: { backgroundColor: '#f8fafc', color: '#94a3b8' },
  textarea: { minHeight: 70, textAlignVertical: 'top' },
  row2: { flexDirection: 'row', gap: 10 },
  warnBox: { backgroundColor: '#fffbeb', borderWidth: 1, borderColor: '#fde68a', borderRadius: 8, padding: 10 },
  warnText: { fontSize: 12, color: '#92400e' },
  refHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  link: { fontSize: 13, color: '#1E3A5F', fontWeight: '600' },
  empty: { fontSize: 13, color: '#94a3b8' },
  refCard: { borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 10, padding: 12, marginBottom: 10, gap: 4 },
  refCardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  refLabel: { fontSize: 11, fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase' },
  remove: { fontSize: 11, color: '#dc2626' },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  btn: { backgroundColor: '#1E3A5F', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 },
  btnText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  msg: { fontSize: 12, color: '#64748b' },
})