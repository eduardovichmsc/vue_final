import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../store/auth.js'

export function useAuth() {
  const store = useAuthStore()
  const router = useRouter()

  const user = computed(() => store.user)
  const isAuth = computed(() => store.isAuth)
  const isStudent = computed(() => store.isStudent)
  const isEmployer = computed(() => store.isEmployer)
  const isAdmin = computed(() => store.isAdmin)

  function logout() {
    store.logout()
    router.push({ name: 'home' })
  }

  return { user, isAuth, isStudent, isEmployer, isAdmin, logout }
}
