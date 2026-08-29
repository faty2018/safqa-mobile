import { useState } from 'react'
import {
  View, Text, TextInput, Pressable, StyleSheet, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import { ChevronLeft, Check } from 'lucide-react-native'
import { signup, type SignupForm } from '../../lib/api/signup'

const STEPS = ['Entreprise', 'Compte admin']

export default function Signup() {
  const [step, setStep] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const [form, setForm] = useState<SignupForm>({
    raisonSociale: '', ice: '', nomAdmin: '', emailAdmin: '', motDePasse: '',
  })

  function update<K extends keyof SignupForm>(key: K, value: string) {
    setForm(f => ({ ...f, [key]: value }))
  }

  function goNext() {
    setError(null)
    if (!form.raisonSociale.trim() || !form.ice.trim()) {
      setError("Merci de renseigner la raison sociale et l'ICE.")
      return
    }
    setStep(1)
  }

  async function handleSubmit() {
    setError(null)
    if (!form.nomAdmin.trim() || !form.emailAdmin.trim() || form.motDePasse.length < 8) {
      setError('Merci de compléter tous les champs (mot de passe : 8 caractères minimum).')
      return
    }
    setLoading(true)
    const res = await signup(form)
    setLoading(false)
    if (res.error) {
      setError(res.error)
      return
    }
    router.replace('/(app)')
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Pressable onPress={() => router.back()} style={styles.retour}>
            <ChevronLeft size={18} color="#64748b" />
            <Text style={styles.retourText}>Retour</Text>
          </Pressable>

          <View style={styles.stepsRow}>
            {STEPS.map((label, i) => (
              <View key={label} style={styles.stepItem}>
                <View style={[
                  styles.stepCircle,
                  i < step && styles.stepCircleDone,
                  i === step && styles.stepCircleActive,
                ]}>
                  {i < step ? <Check size={12} color="#fff" /> : <Text style={[
                    styles.stepNumber, i === step && styles.stepNumberActive,
                  ]}>{i + 1}</Text>}
                </View>
                <Text style={[styles.stepLabel, i <= step && styles.stepLabelActive]}>{label}</Text>
                {i < STEPS.length - 1 && <View style={styles.stepLine} />}
              </View>
            ))}
          </View>

          <Text style={styles.title}>{step === 0 ? 'Votre entreprise' : 'Votre compte administrateur'}</Text>
          <Text style={styles.subtitle}>
            {step === 0
              ? 'Ces informations identifient votre entreprise sur Safqa.'
              : 'Vous serez administrateur de ce compte entreprise.'}
          </Text>

          {step === 0 ? (
            <View style={{ gap: 16 }}>
              <View>
                <Text style={styles.fieldLabel}>Raison sociale</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: Atlas Conseil SARL"
                  placeholderTextColor="#94a3b8"
                  value={form.raisonSociale}
                  onChangeText={t => update('raisonSociale', t)}
                />
              </View>
              <View>
                <Text style={styles.fieldLabel}>ICE</Text>
                <TextInput
                  style={styles.input}
                  placeholder="000000000000000"
                  placeholderTextColor="#94a3b8"
                  keyboardType="numeric"
                  value={form.ice}
                  onChangeText={t => update('ice', t)}
                />
              </View>
            </View>
          ) : (
            <View style={{ gap: 16 }}>
              <View>
                <Text style={styles.fieldLabel}>Nom complet</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: Youssef Bakkali"
                  placeholderTextColor="#94a3b8"
                  value={form.nomAdmin}
                  onChangeText={t => update('nomAdmin', t)}
                />
              </View>
              <View>
                <Text style={styles.fieldLabel}>Email professionnel</Text>
                <TextInput
                  style={styles.input}
                  placeholder="vous@entreprise.ma"
                  placeholderTextColor="#94a3b8"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  value={form.emailAdmin}
                  onChangeText={t => update('emailAdmin', t)}
                />
              </View>
              <View>
                <Text style={styles.fieldLabel}>Mot de passe</Text>
                <TextInput
                  style={styles.input}
                  placeholder="8 caractères minimum"
                  placeholderTextColor="#94a3b8"
                  secureTextEntry
                  autoCapitalize="none"
                  value={form.motDePasse}
                  onChangeText={t => update('motDePasse', t)}
                />
              </View>
            </View>
          )}

          {error && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <View style={styles.actionsRow}>
            {step === 1 && (
              <Pressable style={styles.backBtn} onPress={() => { setError(null); setStep(0) }}>
                <ChevronLeft size={14} color="#1E3A5F" />
                <Text style={styles.backBtnText}>Retour</Text>
              </Pressable>
            )}
            <Pressable
              style={styles.mainBtn}
              onPress={step === 0 ? goNext : handleSubmit}
              disabled={loading}
            >
              <Text style={styles.mainBtnText}>
                {step === 0 ? 'Continuer' : loading ? 'Création en cours...' : 'Créer mon compte'}
              </Text>
            </Pressable>
          </View>

          <Pressable onPress={() => router.push('/(auth)/login')} style={{ marginTop: 20 }}>
            <Text style={styles.loginLink}>
              Déjà inscrit ? <Text style={styles.loginLinkBold}>Se connecter</Text>
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
  scroll: { paddingHorizontal: 24, paddingTop: 8, paddingBottom: 40 },
  retour: { flexDirection: 'row', alignItems: 'center', gap: 2, marginBottom: 20 },
  retourText: { fontSize: 14, color: '#64748b' },
  stepsRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 28 },
  stepItem: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  stepCircle: {
    width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, borderColor: '#e2e8f0',
    alignItems: 'center', justifyContent: 'center', marginRight: 6,
  },
  stepCircleActive: { borderColor: '#1E3A5F', borderWidth: 2 },
  stepCircleDone: { backgroundColor: '#1E3A5F', borderColor: '#1E3A5F' },
  stepNumber: { fontSize: 12, color: '#94a3b8', fontWeight: '600' },
  stepNumberActive: { color: '#1E3A5F' },
  stepLabel: { fontSize: 12, color: '#94a3b8', fontWeight: '600' },
  stepLabelActive: { color: '#1E3A5F' },
  stepLine: { flex: 1, height: 1, backgroundColor: '#e2e8f0', marginHorizontal: 8 },
  title: { fontSize: 18, fontWeight: '700', color: '#0f172a', marginBottom: 4 },
  subtitle: { fontSize: 13, color: '#64748b', marginBottom: 24 },
  fieldLabel: { fontSize: 11, fontWeight: '700', color: '#64748b', textTransform: 'uppercase', marginBottom: 6, letterSpacing: 0.3 },
  input: {
    borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 10, paddingHorizontal: 14,
    paddingVertical: 12, fontSize: 15, color: '#0f172a', backgroundColor: '#f8fafc',
  },
  errorBox: { backgroundColor: '#fef2f2', borderRadius: 8, padding: 10, marginTop: 16 },
  errorText: { fontSize: 13, color: '#b91c1c' },
  actionsRow: { flexDirection: 'row', gap: 10, marginTop: 24 },
  backBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1, borderColor: '#e2e8f0',
    borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12,
  },
  backBtnText: { fontSize: 14, fontWeight: '600', color: '#1E3A5F' },
  mainBtn: { flex: 1, backgroundColor: '#1E3A5F', borderRadius: 10, paddingVertical: 14, alignItems: 'center' },
  mainBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  loginLink: { textAlign: 'center', fontSize: 13, color: '#64748b' },
  loginLinkBold: { fontWeight: '700', color: '#1E3A5F' },
})