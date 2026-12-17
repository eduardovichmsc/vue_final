import { computed } from 'vue'
import { useOptionsStore } from '../store/options.js'

export function useOptions() {
  const store = useOptionsStore()

  const FORMATS = computed(() => store.formats)
  const FIELDS = computed(() => store.fields)
  const CITIES = computed(() => store.cities)
  const SORTS = computed(() => store.sorts)
  const RESPONSE_TEMPLATES = computed(() => store.responseTemplates)

  return { FORMATS, FIELDS, CITIES, SORTS, RESPONSE_TEMPLATES }
}
