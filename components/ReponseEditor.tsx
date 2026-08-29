import { useState } from 'react'
import { View, Text, TextInput, Pressable, StyleSheet, ActivityIndicator } from 'react-native'
import { Save, Download } from 'lucide-react-native'
import { sauvegarderReponse, type Section } from '../lib/api/reponses'
import { exporterReponseWord } from '../lib/export/wordExport'

const STATUT_LABELS: Record<string, string> = {
  brouillon: 'Brouillon',
  en_revision: 'En révision',
  soumis: 'Soumis',
}

export function ReponseEditor({
  reponseId,
  sectionsInitiales,
  statut,
  aoReference,
  aoIntitule,
}: {
  reponseId: string
  sectionsInitiales: Section[]
  statut: string
  aoReference: string
  aoIntitule: string
}) {
  const [sections, setSections] = useState<Section[]>(sectionsInitiales)
  const [saving, setSaving] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  function modifierSection(idx: number, contenu: string) {
    setSections(prev => prev.map((s, i) => (i === idx ? { ...s, contenu } : s)))
  }

  async function sauvegarder() {
    setSaving(true)
    setMessage(null)
    const res = await sauvegarderReponse(reponseId, sections)
    setMessage(res.error ? 'Erreur lors de la sauvegarde' : 'Enregistré ✓')
    setSaving(false)
  }

async function exporter() {
  setExporting(true)
  try {
    await exporterReponseWord(sections, aoIntitule, aoReference)
  } catch (err) {
    console.log('ERREUR EXPORT:', err)
    setMessage("Erreur lors de l'export : " + String(err))
  } finally {
    setExporting(false)
  }
}

  return (
    <View style={{ gap: 20 }}>
      <View style={styles.toolbar}>
        <View style={styles.statutBadge}>
          <Text style={styles.statutText}>{STATUT_LABELS[statut] ?? statut}</Text>
        </View>

        <View style={styles.actions}>
          <Pressable style={styles.btnSecondary} onPress={sauvegarder} disabled={saving}>
            {saving ? <ActivityIndicator size={14} color="#1E3A5F" /> : <Save size={14} color="#1E3A5F" />}
            <Text style={styles.btnSecondaryText}>Enregistrer</Text>
          </Pressable>
          <Pressable style={styles.btnPrimary} onPress={exporter} disabled={exporting}>
            {exporting ? <ActivityIndicator size={14} color="#fff" /> : <Download size={14} color="#fff" />}
            <Text style={styles.btnPrimaryText}>Exporter Word</Text>
          </Pressable>
        </View>
      </View>

      {message && <Text style={styles.message}>{message}</Text>}

      {sections.map((section, idx) => (
        <View key={idx} style={styles.sectionCard}>
          <Text style={styles.sectionLabel}>{section.titre}</Text>
          <TextInput
            style={styles.textarea}
            value={section.contenu}
            onChangeText={text => modifierSection(idx, text)}
            multiline
            numberOfLines={6}
            textAlignVertical="top"
          />
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  toolbar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 },
  statutBadge: { backgroundColor: '#f1f5f9', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 14 },
  statutText: { fontSize: 12, fontWeight: '600', color: '#475569' },
  actions: { flexDirection: 'row', gap: 8 },
  btnSecondary: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: '#cbd5e1', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  btnSecondaryText: { fontSize: 13, fontWeight: '600', color: '#1E3A5F' },
  btnPrimary: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#1E3A5F', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  btnPrimaryText: { fontSize: 13, fontWeight: '600', color: '#fff' },
  message: { fontSize: 13, color: '#64748b' },
  sectionCard: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 12, padding: 16 },
  sectionLabel: { fontSize: 14, fontWeight: '700', color: '#1E293B', marginBottom: 10 },
  textarea: { borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 8, padding: 10, fontSize: 13, lineHeight: 19, minHeight: 120 },
})