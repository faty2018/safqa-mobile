import { useState } from 'react'
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native'
import { updateNom, updatePassword, type MonProfil } from '../../lib/api/compte'

const ROLE_LABELS: Record<string, string> = {
  administrateur: 'Administrateur',
  bid_manager: 'Bid Manager',
  analyste: 'Analyste',
}

export function MonCompteTab({ profil }: { profil: MonProfil }) {
  const [nom, setNom] = useState(profil.nom)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  const [newPassword, setNewPassword] = useState('')
  const [pwSaving, setPwSaving] = useState(false)
  const [pwMessage, setPwMessage] = useState<string | null>(null)

  async function saveNom() {
    setSaving(true)
    setMessage(null)
    const res = await updateNom(profil.id, nom)
    setSaving(false)
    setMessage(res.error ? "Erreur lors de l'enregistrement" : 'Enregistré ✓')
  }

  async function changePassword() {
    setPwSaving(true)
    setPwMessage(null)
    const res = await updatePassword(newPassword)
    setPwSaving(false)
    setPwMessage(res.error ?? 'Mot de passe mis à jour ✓')
    if (!res.error) setNewPassword('')
  }

  return (
    <View style={{ gap: 16 }}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Informations</Text>

        <Text style={styles.label}>Nom complet</Text>
        <TextInput style={styles.input} value={nom} onChangeText={setNom} />

        <Text style={styles.label}>Email</Text>
        <TextInput style={[styles.input, styles.inputDisabled]} value={profil.email} editable={false} />

        <Text style={styles.label}>Rôle</Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleBadgeText}>{ROLE_LABELS[profil.role] ?? profil.role}</Text>
        </View>

        <View style={styles.actionRow}>
          <Pressable style={styles.btn} onPress={saveNom} disabled={saving}>
            <Text style={styles.btnText}>{saving ? 'Enregistrement...' : 'Enregistrer'}</Text>
          </Pressable>
          {message && <Text style={styles.msg}>{message}</Text>}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Mot de passe</Text>
        <TextInput
          style={styles.input}
          placeholder="Nouveau mot de passe"
          secureTextEntry
          autoCapitalize="none"
          value={newPassword}
          onChangeText={setNewPassword}
        />
        <View style={styles.actionRow}>
          <Pressable style={styles.btn} onPress={changePassword} disabled={pwSaving}>
            <Text style={styles.btnText}>{pwSaving ? '...' : 'Changer le mot de passe'}</Text>
          </Pressable>
          {pwMessage && <Text style={styles.msg}>{pwMessage}</Text>}
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#e2e8f0' },
  cardTitle: { fontSize: 14, fontWeight: '700', color: '#0f172a', marginBottom: 12 },
  label: { fontSize: 12, color: '#64748b', marginBottom: 4, marginTop: 10 },
  input: { borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 8, padding: 10, fontSize: 14 },
  inputDisabled: { backgroundColor: '#f8fafc', color: '#94a3b8' },
  roleBadge: { alignSelf: 'flex-start', backgroundColor: '#f1f5f9', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  roleBadgeText: { fontSize: 12, fontWeight: '600', color: '#475569' },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 16 },
  btn: { backgroundColor: '#1E3A5F', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 },
  btnText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  msg: { fontSize: 12, color: '#64748b' },
})