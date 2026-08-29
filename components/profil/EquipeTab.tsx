import { useEffect, useState } from 'react'
import { View, Text, TextInput, Pressable, StyleSheet, ActivityIndicator, Alert } from 'react-native'
import { listerMembres, changerRoleMembre, retirerMembre, inviterMembre, type Membre } from '../../lib/api/membres'

const ROLES = ['administrateur', 'bid_manager', 'analyste'] as const

export function EquipeTab({ entrepriseId, currentUserId }: { entrepriseId: string; currentUserId: string }) {
  const [membres, setMembres] = useState<Membre[]>([])
  const [loading, setLoading] = useState(true)
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<typeof ROLES[number]>('analyste')
  const [inviting, setInviting] = useState(false)
  const [inviteMsg, setInviteMsg] = useState<string | null>(null)

  async function charger() {
    setLoading(true)
    setMembres(await listerMembres(entrepriseId))
    setLoading(false)
  }

  useEffect(() => { charger() }, [entrepriseId])

  async function inviter() {
    setInviting(true)
    setInviteMsg(null)
    const res = await inviterMembre(email, role, entrepriseId)
    setInviting(false)
    if (res.error) {
      setInviteMsg(res.error)
      return
    }
    setInviteMsg('Invitation envoyée ✓')
    setEmail('')
    charger()
  }

  function onChangerRole(userId: string, nouveauRole: string) {
    setMembres(prev => prev.map(m => (m.id === userId ? { ...m, role: nouveauRole as any } : m)))
    changerRoleMembre(userId, nouveauRole).then(res => {
      if (res.error) {
        Alert.alert('Erreur', res.error)
        charger()
      }
    })
  }

  function onRetirer(userId: string) {
    Alert.alert('Retirer ce membre ?', "Cette action est irréversible.", [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Retirer', style: 'destructive', onPress: async () => {
          const res = await retirerMembre(userId)
          if (res.error) Alert.alert('Erreur', res.error)
          else setMembres(prev => prev.filter(m => m.id !== userId))
        }
      },
    ])
  }

  return (
    <View style={{ gap: 12 }}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Inviter un membre</Text>
        <TextInput
          style={styles.input}
          placeholder="email@entreprise.ma"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />
        <View style={styles.roleRow}>
          {ROLES.map(r => (
            <Pressable key={r} onPress={() => setRole(r)} style={[styles.roleChip, role === r && styles.roleChipActive]}>
              <Text style={[styles.roleChipText, role === r && styles.roleChipTextActive]}>{r}</Text>
            </Pressable>
          ))}
        </View>
        <Pressable style={styles.btn} onPress={inviter} disabled={inviting || !email}>
          <Text style={styles.btnText}>{inviting ? '...' : 'Inviter'}</Text>
        </Pressable>
        {inviteMsg && <Text style={styles.msg}>{inviteMsg}</Text>}
      </View>

      {loading ? (
        <ActivityIndicator />
      ) : (
        <View style={styles.card}>
          {membres.map(m => (
            <View key={m.id} style={styles.membreRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.membreNom}>{m.nom || '(sans nom)'}</Text>
                <Text style={styles.membreEmail}>{m.email}</Text>
              </View>
              <View style={styles.roleRowSmall}>
                {ROLES.map(r => (
                  <Pressable
                    key={r}
                    disabled={m.id === currentUserId}
                    onPress={() => onChangerRole(m.id, r)}
                    style={[styles.roleChipSmall, m.role === r && styles.roleChipActive]}
                  >
                    <Text style={[styles.roleChipTextSmall, m.role === r && styles.roleChipTextActive]}>{r}</Text>
                  </Pressable>
                ))}
              </View>
              {m.id !== currentUserId && (
                <Pressable onPress={() => onRetirer(m.id)}>
                  <Text style={styles.remove}>Retirer</Text>
                </Pressable>
              )}
            </View>
          ))}
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#e2e8f0', gap: 8 },
  cardTitle: { fontSize: 14, fontWeight: '700', color: '#0f172a', marginBottom: 4 },
  input: { borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 8, padding: 10, fontSize: 14 },
  roleRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  roleRowSmall: { gap: 4, marginVertical: 6 },
  roleChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: '#f1f5f9' },
  roleChipSmall: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: '#f1f5f9', alignSelf: 'flex-start' },
  roleChipActive: { backgroundColor: '#1E3A5F' },
  roleChipText: { fontSize: 12, color: '#475569' },
  roleChipTextSmall: { fontSize: 11, color: '#475569' },
  roleChipTextActive: { color: '#fff', fontWeight: '600' },
  btn: { backgroundColor: '#1E3A5F', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8, alignSelf: 'flex-start' },
  btnText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  msg: { fontSize: 12, color: '#64748b' },
  membreRow: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  membreNom: { fontSize: 14, fontWeight: '600', color: '#0f172a' },
  membreEmail: { fontSize: 12, color: '#64748b' },
  remove: { fontSize: 12, color: '#dc2626', fontWeight: '600' },
})