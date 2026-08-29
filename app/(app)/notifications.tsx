import { useState, useCallback } from 'react'
import { View, Text, FlatList, Pressable, StyleSheet, ActivityIndicator } from 'react-native'
import { router, useFocusEffect } from 'expo-router'
import { getNotifications, marquerNotificationLue, marquerToutesLues } from '../../lib/api/notifications'
import { NotificationAlerte } from '../../lib/types'
import { SafeAreaView } from 'react-native-safe-area-context'


export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState<NotificationAlerte[]>([])
  const [loading, setLoading] = useState(true)

  async function charger() {
    setLoading(true)
    const data = await getNotifications()
    setNotifications(data)
    setLoading(false)
  }

  useFocusEffect(useCallback(() => { charger() }, []))

  async function onPressNotif(notif: NotificationAlerte) {
    if (!notif.lu) {
      await marquerNotificationLue(notif.id)
      setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, lu: true } : n))
    }
    router.push(`/ao/${notif.aoId}`)
  }

  async function onToutMarquerLu() {
    await marquerToutesLues()
    setNotifications(prev => prev.map(n => ({ ...n, lu: true })))
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Alertes & Notifications</Text>
          <Text style={styles.subtitle}>Restez informé des échéances et opportunités.</Text>
        </View>
        <Pressable onPress={onToutMarquerLu}>
          <Text style={styles.markAll}>Tout marquer lu</Text>
        </Pressable>
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} />
      ) : notifications.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Aucune notification pour le moment.</Text>
        </View>
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => onPressNotif(item)}
              style={[styles.item, !item.lu && styles.itemUnread]}
            >
              {!item.lu && <View style={styles.dot} />}
              <View style={{ flex: 1 }}>
                <Text style={styles.itemTitre}>{item.titre}</Text>
                {item.message && <Text style={styles.itemMessage}>{item.message}</Text>}
                {item.dateLimiteOffre && (
                  <Text style={styles.itemDate}>
                    Publié le {new Date(item.dateLimiteOffre).toLocaleDateString('fr-FR', {
                      day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
                    })}
                  </Text>
                )}
              </View>
            </Pressable>
          )}
        />
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', padding: 16, paddingBottom: 8 },
  title: { fontSize: 18, fontWeight: '700', color: '#1E3A5F' },
  subtitle: { fontSize: 13, color: '#64748b', marginTop: 2 },
  markAll: { fontSize: 13, color: '#4A90D9', fontWeight: '600' },
  empty: { padding: 20 },
  emptyText: { fontSize: 13, color: '#94a3b8' },
  list: { paddingHorizontal: 16, paddingBottom: 20 },
  item: { flexDirection: 'row', gap: 10, backgroundColor: '#fff', padding: 14, borderRadius: 10, marginBottom: 8, borderWidth: 1, borderColor: '#eef2f6' },
  itemUnread: { backgroundColor: '#eff6ff' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#4A90D9', marginTop: 5 },
  itemTitre: { fontSize: 14, fontWeight: '600', color: '#1E3A5F' },
  itemMessage: { fontSize: 13, color: '#64748b', marginTop: 2 },
  itemDate: { fontSize: 12, color: '#b45309', fontWeight: '600', marginTop: 4 },
})