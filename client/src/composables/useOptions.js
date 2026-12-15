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

  const formatLabel = (value) => store.formats.find((f) => f.value === value)?.label ?? value
  const statusLabel = (value) => store.statuses.find((s) => s.value === value)?.label ?? value
  const formatSalary = (internship) =>
    internship.paid && internship.salary
      ? `${internship.salary.toLocaleString('ru-RU')} ₸ / month`
      : 'Unpaid'

  return { FORMATS, FIELDS, CITIES, SORTS, STATUSES, formatLabel, statusLabel, formatSalary }
}
