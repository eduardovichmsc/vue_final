<script setup>
import { watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useRequest } from '../composables/useRequest.js'
import { useAuth } from '../composables/useAuth.js'
import { useFavoriteToggle } from '../composables/useFavoriteToggle.js'
import { getCompany } from '../actions/companies.js'
import DataState from '../components/DataState.vue'
import PageHeader from '../components/PageHeader.vue'
import UserAvatar from '../components/UserAvatar.vue'
import InternshipCard from '../components/InternshipCard.vue'

const route = useRoute()
const router = useRouter()
const { isStudent } = useAuth()
const { data: company, loading, error, execute } = useRequest(getCompany)

const { toggle: toggleFavorite } = useFavoriteToggle()

watch(
  () => route.params.id,
  (id) => {
    if (id && route.name === 'company') execute(id)
  },
  { immediate: true },
)

async function toggle(internship) {
  const updated = await toggleFavorite(internship)
  if (!updated) return
  company.value = {
    ...company.value,
    internships: company.value.internships.map((i) => (i.id === updated.id ? updated : i)),
  }
}
</script>

<template>
  <DataState :loading="loading" :error="error" @retry="execute(route.params.id)">
    <template v-if="company">
      <PageHeader :subtitle="`${company.industry} · ${company.city}`">
        <template #title>
          <div class="flex items-center gap-3">
            <UserAvatar :src="company.logoUrl" :name="company.name" :size="48" shape="square" />
            <h1 class="text-2xl font-semibold">{{ company.name }}</h1>
          </div>
        </template>
        <template #extra>
          <a v-if="company.website" :href="company.website" target="_blank" rel="noopener">
            <a-button><GlobalOutlined /> Website</a-button>
          </a>
        </template>
        <p v-if="company.description" class="mt-4 max-w-3xl text-gray-700">
          {{ company.description }}
        </p>
      </PageHeader>

      <h2 class="mb-4 text-lg font-semibold">
        Internships
        <span class="text-gray-400"
          >({{ company.openCount }} open of {{ company.internships.length }})</span
        >
      </h2>
      <DataState
        :empty="company.internships.length === 0"
        empty-title="This company has no internships yet"
      >
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <InternshipCard
            v-for="item in company.internships"
            :key="item.id"
            :internship="item"
            :show-favorite="isStudent"
            @open="router.push({ name: 'internship', params: { id: $event } })"
            @favorite="toggle"
          />
        </div>
      </DataState>
    </template>
  </DataState>
</template>
