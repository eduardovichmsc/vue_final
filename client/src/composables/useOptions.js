import { computed } from 'vue'
import { useOptionsStore } from '../store/options.js'

export function useOptions() {
  const store = useOptionsStore()
  store.load().catch(() => {})

  const FORMATS = computed(() => store.formats)
  const FIELDS = computed(() => store.fields)
  const CITIES = computed(() => store.cities)
  const SORTS = computed(() => store.sorts)
  const STATUSES = computed(() => store.statuses)
  const RESPONSE_TEMPLATES = computed(() => store.responseTemplates)

  return { FORMATS, FIELDS, CITIES, SORTS, STATUSES, RESPONSE_TEMPLATES }
}
