import { ref } from 'vue'
import { message } from 'ant-design-vue'
import { useFavoritesStore } from '../store/favorites.js'
import { useAuth } from './useAuth.js'

export function useFavoriteToggle() {
  const favorites = useFavoritesStore()
  const { isStudent, requireAuth } = useAuth()
  const pendingId = ref(null)

  async function toggle(internship) {
    if (!requireAuth()) return null
    if (!isStudent.value) return null
    pendingId.value = internship.id
    try {
      const updated = await favorites.toggle(internship)
      message.success(updated.favorite ? 'Added to favorites' : 'Removed from favorites')
      return updated
    } catch (e) {
      message.error(e.message)
      return null
    } finally {
      pendingId.value = null
    }
  }

  return { toggle, pendingId }
}
