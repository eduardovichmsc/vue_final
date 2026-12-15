import axios from 'axios'
import { useAuthStore } from '../store/auth.js'
import router from '../router/index.js'

const api = axios.create({ baseURL: '/api', timeout: 15000 })

api.interceptors.request.use((config) => {
  const auth = useAuthStore()
  if (auth.token) config.headers.Authorization = `Bearer ${auth.token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const serverMessage = error.response?.data?.message
    const unreachable = !error.response || (status >= 500 && !serverMessage)
    const message = Array.isArray(serverMessage)
      ? serverMessage.join('; ')
      : serverMessage ||
        (unreachable
          ? 'Server is not reachable. Please try again in a moment.'
          : 'Something went wrong')

    const isAuthCall =
      error.config?.url?.startsWith('/auth/login') ||
      error.config?.url?.startsWith('/auth/register')
    if (status === 401 && !isAuthCall) {
      const auth = useAuthStore()
      if (auth.token) auth.logout()
      const current = router.currentRoute.value
      if (current.meta.requiresAuth) {
        router.push({ name: 'login', query: { redirect: current.fullPath } })
      }
    }

    const normalized = new Error(message)
    normalized.status = status
    return Promise.reject(normalized)
  },
)

export default api
