import { useEffect, useState, useCallback } from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { getNombreNotificationsNonLues } from '../lib/api/notifications'
import { useFocusEffect } from 'expo-router'
import { supabase } from '../lib/supabase'


export function useNotificationCount() {
  const [count, setCount] = useState(0)

  const refresh = useCallback(() => {
    getNombreNotificationsNonLues().then(setCount)
  }, [])

  useFocusEffect(refresh)
  useEffect(() => {
    // Rafraîchit en temps réel quand une notif arrive
    const channel = supabase
      .channel('notifications-count')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications' }, refresh)
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [refresh])

  return count
}

export function NotificationBadge({ count }: { count: number }) {
  if (count === 0) return null
  return (
    <View style={styles.badge}>
      <Text style={styles.text}>{count > 9 ? '9+' : count}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  badge: {
    position: 'absolute', top: -4, right: -6, backgroundColor: '#dc2626',
    borderRadius: 9, minWidth: 18, height: 18, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 4,
  },
  text: { color: '#fff', fontSize: 10, fontWeight: '700' },
})