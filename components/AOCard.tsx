import { View, Text, Pressable, StyleSheet } from 'react-native'
import { ExternalLink, Building2 } from 'lucide-react-native'
import * as Linking from 'expo-linking'
import { FollowButton } from './FollowButton'
import { AORow } from '../lib/api/ao'
import { deriveStatus } from '../lib/types'

const STATUS_STYLE: Record<string, { bg: string; label: string }> = {
  nouveau: { bg: '#4A90D9', label: 'Nouveau' },
  en_cours: { bg: '#E8A33D', label: 'En cours' },
  cloture: { bg: '#94a3b8', label: 'Clôturé' },
}

const CATEGORY_STYLE: Record<string, string> = {
  Travaux: '#b45309',
  Fournitures: '#0369a1',
  Services: '#6d28d9',
}

export function AOCard({ ao, suivi, onPress }: { ao: AORow; suivi: boolean; onPress: () => void }) {
  const statut = STATUS_STYLE[deriveStatus(ao)]

  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.header}>
        {ao.categorieNom ? (
          <Text style={[styles.categorie, { color: CATEGORY_STYLE[ao.categorieNom] ?? '#64748b' }]}>
            {ao.categorieNom}
          </Text>
        ) : <View />}
        <View style={styles.headerRight}>
          <View style={[styles.badge, { backgroundColor: statut.bg }]}>
            <Text style={styles.badgeText}>{statut.label}</Text>
          </View>
          {ao.statutAnalyse === 'terminee' && (
            <View style={styles.badgeIA}>
              <Text style={styles.badgeIAText}>IA</Text>
            </View>
          )}
          <FollowButton aoId={ao.id} initialFollowing={suivi} />
        </View>
      </View>

      <Text style={styles.intitule} numberOfLines={2}>{ao.intitule}</Text>

      <View style={styles.acheteurRow}>
        <Building2 size={13} color="#64748b" />
        <Text style={styles.acheteur} numberOfLines={1}>{ao.acheteurPublic}</Text>
      </View>

      <View style={styles.footer}>
        <View>
          <Text style={styles.reference}>{ao.reference}</Text>
          <Text style={styles.deadline}>
            {ao.dateLimiteRemisePlis
              ? `Limite : ${new Date(ao.dateLimiteRemisePlis).toLocaleDateString('fr-FR')}`
              : 'Date limite non renseignée'}
          </Text>
        </View>
        {ao.lienSource && (
          <Pressable onPress={() => Linking.openURL(ao.lienSource!)} style={styles.lienBtn}>
            <Text style={styles.lienText}>Voir</Text>
            <ExternalLink size={12} color="#1E3A5F" />
          </Pressable>
        )}
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: '#eef2f6' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  categorie: { fontSize: 12, fontWeight: '600' },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  badgeText: { fontSize: 11, color: '#fff', fontWeight: '600' },
  badgeIA: { backgroundColor: '#d1fae5', paddingHorizontal: 6, paddingVertical: 3, borderRadius: 6 },
  badgeIAText: { fontSize: 10, color: '#047857', fontWeight: '700' },
  intitule: { fontSize: 15, fontWeight: '700', color: '#1E3A5F', marginBottom: 6 },
  acheteurRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 10 },
  acheteur: { fontSize: 13, color: '#475569', flex: 1 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 10 },
  reference: { fontSize: 11, color: '#94a3b8', fontFamily: 'monospace' },
  deadline: { fontSize: 12, color: '#64748b', marginTop: 2 },
  lienBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  lienText: { fontSize: 12, fontWeight: '600', color: '#1E3A5F' },
})