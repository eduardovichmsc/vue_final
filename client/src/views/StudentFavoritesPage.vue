<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useFavoritesStore } from '../store/favorites.js'
import { useRequest } from '../composables/useRequest.js'
import { useFavoriteToggle } from '../composables/useFavoriteToggle.js'
import PageHeader from '../components/PageHeader.vue'
import DataState from '../components/DataState.vue'
import InternshipCard from '../components/InternshipCard.vue'

const router = useRouter()
const favorites = useFavoritesStore()
const { toggle } = useFavoriteToggle()
const { loading, error, execute } = useRequest(() => favorites.fetch())
onMounted(execute)
</script>

<template>
  <div>
    <PageHeader title="Favorites" subtitle="Internships you saved for later" />
    <DataState
      :loading="loading"
      :error="error"
      :empty="favorites.items.length === 0"
      empty-title="No favorites yet"
      empty-description="Tap the star on any internship to save it here."
      @retry="execute"
    >
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <InternshipCard
          v-for="item in favorites.items"
          :key="item.id"
          :internship="item"
          show-favorite
          @open="router.push({ name: 'internship', params: { id: $event } })"
          @favorite="toggle"
        >
          <template #actions>
            <a-tag v-if="item.applied" color="green">Applied</a-tag>
            <a-tag v-else-if="!item.canApply" color="default">{{ item.applyBlockedReason }}</a-tag>
            <router-link v-else :to="{ name: 'internship', params: { id: item.id } }">
              <a-button size="small" type="primary">Apply</a-button>
            </router-link>
          </template>
        </InternshipCard>
      </div>
    </DataState>
  </div>
</template>
