<script setup>
import { computed, onActivated, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useInternshipsStore } from '../store/internships.js'
import { useRequest } from '../composables/useRequest.js'
import { useQueryFilters } from '../composables/useQueryFilters.js'
import { useDebounce } from '../composables/useDebounce.js'
import { useAuth } from '../composables/useAuth.js'
import { useFavoriteToggle } from '../composables/useFavoriteToggle.js'
import PageHeader from '../components/PageHeader.vue'
import FilterPanel from '../components/FilterPanel.vue'
import DataState from '../components/DataState.vue'
import InternshipCard from '../components/InternshipCard.vue'

defineOptions({ name: 'InternshipsPage' })

const PAGE_SIZE = 9
const router = useRouter()
const store = useInternshipsStore()
const { isStudent } = useAuth()
const { toggle } = useFavoriteToggle()

const { filters, activeCount, reset } = useQueryFilters({
  search: '',
  city: '',
  format: '',
  field: '',
  paid: '',
  onlyOpen: false,
  sort: 'newest',
  page: 1,
})

const search = computed(() => filters.search)
const debouncedSearch = useDebounce(search, 400)

const params = computed(() => {
  const p = { page: filters.page, limit: PAGE_SIZE, sort: filters.sort }
  if (debouncedSearch.value) p.search = debouncedSearch.value
  for (const key of ['city', 'format', 'field']) if (filters[key]) p[key] = filters[key]
  if (filters.paid !== '') p.paid = filters.paid
  if (filters.onlyOpen) p.onlyOpen = true
  return p
})

const { loading, error, execute } = useRequest((p) => store.fetchList(p))
const lastParams = ref('')

function load(force = false) {
  const key = JSON.stringify(params.value)
  if (!force && key === lastParams.value) return
  lastParams.value = key
  execute(params.value)
}

watch(params, () => load(), { immediate: true })

let firstActivation = true
onActivated(() => {
  if (firstActivation) {
    firstActivation = false
    return
  }
  load(true)
})

function onFiltersUpdate(next) {
  Object.assign(filters, next)
}

function onPageChange(page) {
  filters.page = page
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const subtitle = computed(() => (loading.value ? 'Loading…' : `${store.total} internships found`))
</script>

<template>
  <div>
    <PageHeader title="Internships" :subtitle="subtitle" />

    <FilterPanel
      :filters="filters"
      :active-count="activeCount"
      @update:filters="onFiltersUpdate"
      @reset="reset"
    />

    <div class="mt-6">
      <DataState
        :loading="loading && store.list.length === 0"
        :error="error"
        :empty="store.list.length === 0"
        empty-title="No internships match your filters"
        empty-description="Try removing some filters or searching for something else."
        @retry="load(true)"
      >
        <template #empty>
          <div class="rounded-xl bg-white py-12 text-center">
            <a-empty description="No internships match your filters">
              <a-button v-if="activeCount" type="primary" @click="reset">Reset filters</a-button>
            </a-empty>
          </div>
        </template>

        <a-spin :spinning="loading">
          <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <InternshipCard
              v-for="item in store.list"
              :key="item.id"
              v-memo="[item, isStudent]"
              :internship="item"
              :show-favorite="isStudent"
              @open="router.push({ name: 'internship', params: { id: $event } })"
              @favorite="toggle"
            />
          </div>
        </a-spin>

        <div v-if="store.total > PAGE_SIZE" class="mt-8 flex justify-center">
          <a-pagination
            :current="filters.page"
            :page-size="PAGE_SIZE"
            :total="store.total"
            :show-size-changer="false"
            @change="onPageChange"
          />
        </div>
      </DataState>
    </div>
  </div>
</template>
