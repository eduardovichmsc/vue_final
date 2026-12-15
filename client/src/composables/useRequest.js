import { ref, shallowRef } from 'vue'

export function useRequest(fn, { immediate = false } = {}) {
  const data = shallowRef(null)
  const loading = ref(false)
  const error = ref(null)

  async function execute(...args) {
    loading.value = true
    error.value = null
    try {
      data.value = await fn(...args)
      return data.value
    } catch (e) {
      error.value = e.message || 'Something went wrong'
      return undefined
    } finally {
      loading.value = false
    }
  }

  if (immediate) execute()

  return { data, loading, error, execute }
}
