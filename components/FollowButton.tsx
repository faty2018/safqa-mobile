import { useState } from 'react'
import { Pressable, ActivityIndicator } from 'react-native'
import { Bookmark, BookmarkCheck } from 'lucide-react-native'
import { toggleSuivi } from '../lib/api/suivis';


export function FollowButton({ aoId, initialFollowing }: { aoId: string; initialFollowing: boolean }) {
  const [suivi, setSuivi] = useState(initialFollowing)
  const [loading, setLoading] = useState(false)

  async function handlePress() {
    setLoading(true)
    const prev = suivi
    setSuivi(!prev) // optimiste
    const res = await toggleSuivi(aoId, prev)
    if (res.error) setSuivi(prev) // rollback si erreur
    setLoading(false)
  }

  return (
    <Pressable onPress={handlePress} disabled={loading} hitSlop={8}>
      {loading ? (
        <ActivityIndicator size={14} />
      ) : suivi ? (
        <BookmarkCheck size={18} color="#1E3A5F" />
      ) : (
        <Bookmark size={18} color="#94a3b8" />
      )}
    </Pressable>
  )
}