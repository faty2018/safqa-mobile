import { useEffect, useState } from 'react'
import { View, Text, ScrollView, ActivityIndicator, Pressable, StyleSheet, Linking } from 'react-native'
import { useLocalSearchParams, router } from 'expo-router'
import { ChevronLeft, Building2, ExternalLink, Wallet, Clock, Gauge, Check, CalendarClock, AlertTriangle, FileWarning, Loader2 } from 'lucide-react-native'
import { getAODetail, type AODetail } from '../../lib/api/ao'
import { GenererReponseButton } from '../../components/GenererReponseButton'
import { SafeAreaView } from 'react-native-safe-area-context'

const COMPLEXITE_STYLES: Record<string, { bg: string; text: string }> = {
  faible: { bg: '#ecfdf5', text: '#065f46' },
  moyen: { bg: '#fffbeb', text: '#92400e' },
  eleve: { bg: '#fef2f2', text: '#991b1b' },
}

export default function AODetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const [ao, setAo] = useState<AODetail | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAODetail(id).then(data => {
      setAo(data)
      setLoading(false)
    })
  }, [id])

  if (loading) {
    return <ActivityIndicator style={{ flex: 1 }} />
  }

  if (!ao) {
    return (
      <View style={styles.center}>
        <Text>Appel d'offres introuvable</Text>
      </View>
    )
  }

  const analyse = ao.analyseJson

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <Pressable onPress={() => router.back()} style={styles.retour}>
        <ChevronLeft size={16} color="#64748b" />
        <Text style={styles.retourText}>Retour à la recherche</Text>
      </Pressable>

      {/* En-tête */}
      <View style={styles.card}>
        <Text style={styles.titre}>{ao.intitule}</Text>
        <View style={styles.row}>
          <Building2 size={14} color="#64748b" />
          <Text style={styles.acheteur}>{ao.acheteurPublic}</Text>
        </View>
        <Text style={styles.reference}>{ao.reference}</Text>

        <View style={styles.infosRow}>
          {ao.montantEstime && (
            <Text style={styles.info}><Text style={styles.bold}>Montant :</Text> {ao.montantEstime}</Text>
          )}
          {ao.dateLimiteRemisePlis && (
            <Text style={styles.info}>
              <Text style={styles.bold}>Date limite :</Text> {new Date(ao.dateLimiteRemisePlis).toLocaleDateString('fr-FR')}
            </Text>
          )}
        </View>

        {ao.lienSource && (
          <Pressable onPress={() => Linking.openURL(ao.lienSource!)} style={styles.lienBtn}>
            <Text style={styles.lienText}>Voir sur le portail source</Text>
            <ExternalLink size={13} color="#1E3A5F" />
          </Pressable>
        )}
      </View>

      {/* Analyse IA */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Analyse IA</Text>

        {ao.statutAnalyse === 'terminee' && ao.analyseResume ? (
          <View style={{ gap: 16 }}>
            {(analyse?.montant_estime || analyse?.delai_execution || analyse?.score_complexite) && (
              <View style={styles.statsRow}>
                {analyse?.montant_estime && (
                  <View style={[styles.statBox, { backgroundColor: '#ecfdf5' }]}>
                    <View style={styles.statLabel}>
                      <Wallet size={13} color="#047857" />
                      <Text style={[styles.statLabelText, { color: '#047857' }]}>Montant estimé</Text>
                    </View>
                    <Text style={[styles.statValue, { color: '#065f46' }]}>{analyse.montant_estime}</Text>
                  </View>
                )}
                {analyse?.delai_execution && (
                  <View style={[styles.statBox, { backgroundColor: '#fffbeb' }]}>
                    <View style={styles.statLabel}>
                      <Clock size={13} color="#b45309" />
                      <Text style={[styles.statLabelText, { color: '#b45309' }]}>Délai d'exécution</Text>
                    </View>
                    <Text style={[styles.statValue, { color: '#92400e' }]}>{analyse.delai_execution}</Text>
                  </View>
                )}
                {analyse?.score_complexite && (
                  <View style={[styles.statBox, { backgroundColor: COMPLEXITE_STYLES[analyse.score_complexite]?.bg ?? '#f0f9ff' }]}>
                    <View style={styles.statLabel}>
                      <Gauge size={13} color={COMPLEXITE_STYLES[analyse.score_complexite]?.text} />
                      <Text style={[styles.statLabelText, { color: COMPLEXITE_STYLES[analyse.score_complexite]?.text }]}>Complexité</Text>
                    </View>
                    <Text style={[styles.statValue, { color: COMPLEXITE_STYLES[analyse.score_complexite]?.text, textTransform: 'capitalize' }]}>
                      {analyse.score_complexite}
                    </Text>
                  </View>
                )}
              </View>
            )}

            <View style={styles.resumeBox}>
              <Text style={styles.resumeLabel}>Résumé</Text>
              <Text style={styles.resumeText}>{ao.analyseResume}</Text>
            </View>

            {analyse?.exigences_cles && analyse.exigences_cles.length > 0 && (
              <View>
                <Text style={styles.subLabel}>Exigences clés</Text>
                {analyse.exigences_cles.map((exigence, i) => (
                  <View key={i} style={styles.listItem}>
                    <Check size={15} color="#059669" style={{ marginTop: 2 }} />
                    <Text style={styles.listItemText}>{exigence}</Text>
                  </View>
                ))}
              </View>
            )}

            {analyse?.dates_importantes && analyse.dates_importantes.length > 0 && (
              <View>
                <Text style={styles.subLabel}>Dates importantes</Text>
                {analyse.dates_importantes.map((date, i) => (
                  <View key={i} style={styles.listItem}>
                    <CalendarClock size={15} color="#0284c7" style={{ marginTop: 2 }} />
                    <Text style={styles.listItemText}>{date}</Text>
                  </View>
                ))}
              </View>
            )}

            <View style={styles.divider}>
              <GenererReponseButton aoId={ao.id} />
            </View>
          </View>
        ) : ao.statutAnalyse === 'echec' ? (
          <View style={[styles.alertBox, { backgroundColor: '#fef2f2' }]}>
            <AlertTriangle size={15} color="#b91c1c" />
            <Text style={[styles.alertText, { color: '#b91c1c' }]}>L'analyse IA a échoué pour ce dossier.</Text>
          </View>
        ) : ao.statutAnalyse === 'non_analysable' ? (
          <View style={[styles.alertBox, { backgroundColor: '#f1f5f9' }]}>
            <FileWarning size={15} color="#64748b" />
            <Text style={[styles.alertText, { color: '#64748b' }]}>Ce dossier ne contient pas de document analysable.</Text>
          </View>
        ) : (
          <View style={[styles.alertBox, { backgroundColor: '#f1f5f9' }]}>
            <Loader2 size={15} color="#64748b" />
            <Text style={[styles.alertText, { color: '#64748b' }]}>Analyse en cours de traitement.</Text>
          </View>
        )}
      </View>
    </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  retour: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 12 },
  retourText: { fontSize: 13, color: '#64748b' },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#eef2f6' },
  titre: { fontSize: 17, fontWeight: '700', color: '#1E3A5F' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  acheteur: { fontSize: 13, color: '#64748b' },
  reference: { fontSize: 11, color: '#94a3b8', fontFamily: 'monospace', marginTop: 4 },
  infosRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginTop: 12 },
  info: { fontSize: 13, color: '#334155' },
  bold: { fontWeight: '700' },
  lienBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 12 },
  lienText: { fontSize: 13, fontWeight: '600', color: '#1E3A5F' },
  sectionTitle: { fontSize: 12, fontWeight: '700', color: '#64748b', textTransform: 'uppercase', marginBottom: 12 },
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  statBox: { flex: 1, minWidth: '30%', borderRadius: 10, padding: 10 },
  statLabel: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 4 },
  statLabelText: { fontSize: 11, fontWeight: '600' },
  statValue: { fontSize: 14, fontWeight: '700' },
  resumeBox: { borderLeftWidth: 3, borderLeftColor: '#1E3A5F', backgroundColor: '#eff6ff', padding: 12, borderRadius: 8 },
  resumeLabel: { fontSize: 11, fontWeight: '600', color: '#64748b', marginBottom: 4 },
  resumeText: { fontSize: 13, color: '#1E3A5F', lineHeight: 19 },
  subLabel: { fontSize: 12, fontWeight: '600', color: '#64748b', marginBottom: 8 },
  listItem: { flexDirection: 'row', gap: 8, backgroundColor: '#eff6ff', padding: 10, borderRadius: 8, marginBottom: 6 },
  listItemText: { fontSize: 13, color: '#1E3A5F', flex: 1, lineHeight: 18 },
  divider: { borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 14 },
  alertBox: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderRadius: 8 },
  alertText: { fontSize: 13 },
})