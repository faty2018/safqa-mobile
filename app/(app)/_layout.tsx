import { Redirect, Tabs } from 'expo-router'
import { ActivityIndicator, View, Text, Pressable, StyleSheet } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useAuth } from '../../contexts/AuthContext'
import { supabase } from '../../lib/supabase'
import { useNotificationCount } from '../../components/NotificationBadge'
import { NotificationBadge } from '../../components/NotificationBadge'

export default function AppLayout() {
  const { session, loading, isStaff } = useAuth()
  const notifCount = useNotificationCount()

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator />
      </View>
    )
  }

  if (!session) {
    return <Redirect href="/(auth)/accueil" />
  }

  if (isStaff) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Accès non disponible</Text>
        <Text style={styles.text}>
          L'application mobile Safqa est réservée aux comptes entreprise.{'\n\n'}
          Utilisez la version web pour accéder à votre espace.
        </Text>
        <Pressable style={styles.btn} onPress={() => supabase.auth.signOut()}>
          <Text style={styles.btnText}>Se déconnecter</Text>
        </Pressable>
      </View>
    )
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#1E3A5F',
        tabBarInactiveTintColor: '#94a3b8',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'AOs',
          tabBarIcon: ({ color, size }) => <Ionicons name="search" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="reponses"
        options={{
          title: 'Réponses',
          tabBarIcon: ({ color, size }) => <Ionicons name="document-text" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="notifications"
        options={{
          title: 'Alertes',
          tabBarIcon: ({ color, size }) => (
            <View>
              <Ionicons name="notifications" size={size} color={color} />
              <NotificationBadge count={notifCount} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="profil"
        options={{
          title: 'Profil',
          tabBarIcon: ({ color, size }) => <Ionicons name="person" size={size} color={color} />,
        }}
      />
    </Tabs>

  )
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  title: { fontSize: 18, fontWeight: '700', color: '#1E3A5F', marginBottom: 12 },
  text: { fontSize: 14, color: '#64748b', textAlign: 'center', lineHeight: 20 },
  btn: { marginTop: 24, backgroundColor: '#1E3A5F', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 10 },
  btnText: { color: '#fff', fontWeight: '600' },
})