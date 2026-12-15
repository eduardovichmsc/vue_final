import { computed, reactive, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const parse = (value, fallback) => {
  if (value === undefined || value === null || value === '') return fallback
  if (typeof fallback === 'number') return Number(value) || fallback
  if (value === 'true') return true
  if (value === 'false') return false
  return value
}

export function useQueryFilters(defaults) {
  const route = useRoute()
  const router = useRouter()

  const read = () =>
    Object.fromEntries(
      Object.entries(defaults).map(([key, def]) => [key, parse(route.query[key], def)]),
    )

  const filters = reactive(read())
  const ownRouteName = route.name

  watch(
    () => route.query,
    () => {
      if (route.name !== ownRouteName) return
      Object.assign(filters, read())
    },
  )

  watch(
    filters,
    (value) => {
      const query = {}
      for (const [key, def] of Object.entries(defaults)) {
        const v = value[key]
        if (v !== def && v !== undefined && v !== null && v !== '') query[key] = String(v)
      }
      router.replace({ query })
    },
    { deep: true },
  )

  const activeCount = computed(
    () =>
      Object.entries(defaults).filter(
        ([key, def]) => key !== 'page' && key !== 'sort' && filters[key] !== def,
      ).length,
  )

  function reset() {
    Object.assign(filters, defaults)
  }

  return { filters, activeCount, reset }
}
