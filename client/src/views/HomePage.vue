<script setup>
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useInternshipsStore } from '../store/internships.js'
import { useRequest } from '../composables/useRequest.js'
import { useAuth } from '../composables/useAuth.js'
import { useFavoriteToggle } from '../composables/useFavoriteToggle.js'
import { getStats } from '../actions/stats.js'
import DataState from '../components/DataState.vue'
import InternshipCard from '../components/InternshipCard.vue'

const router = useRouter()
const internships = useInternshipsStore()
const { isAuth, isStudent, isEmployer, isAdmin } = useAuth()
const { toggle } = useFavoriteToggle()

const stats = useRequest(getStats)
const latest = useRequest(() => internships.fetchLatest())

onMounted(() => {
  stats.execute()
  latest.execute()
})

const statItems = computed(() => {
  const s = stats.data.value
  if (!s) return []
  return [
    { label: 'Open internships', value: s.openInternships },
    { label: 'Companies', value: s.companies },
    { label: 'Students', value: s.students },
    { label: 'Applications sent', value: s.applications },
  ]
})

const cta = computed(() => {
  if (isEmployer.value)
    return {
      label: 'Post an internship',
      to: { name: 'employer-internship-new' },
    }
  if (isAdmin.value) return { label: 'Open admin panel', to: { name: 'admin' } }
  if (isStudent.value) return { label: 'Browse internships', to: { name: 'internships' } }
  return { label: 'Find an internship', to: { name: 'internships' } }
})
</script>

<template>
  <div class="flex flex-col gap-10">
    <section
      class="rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 px-6 py-12 text-white md:px-12"
    >
      <h1 class="max-w-2xl text-3xl font-bold leading-tight md:text-4xl">
        Your first job should not require experience you can't get without a first job
      </h1>
      <p class="mt-4 max-w-2xl text-lg text-blue-100">
        Internships and entry-level roles for students only. No "1+ years of experience" — your
        profile is your resume, and applying takes one message.
      </p>
      <div class="mt-8 flex flex-wrap gap-3">
        <router-link :to="cta.to">
          <a-button size="large" class="font-medium">{{ cta.label }}</a-button>
        </router-link>
        <router-link v-if="!isAuth" :to="{ name: 'register', query: { role: 'EMPLOYER' } }">
          <a-button size="large" ghost>I'm an employer</a-button>
        </router-link>
      </div>
    </section>

    <section>
      <DataState
        :loading="stats.loading.value"
        :error="stats.error.value"
        :rows="1"
        @retry="stats.execute()"
      >
        <div class="grid grid-cols-2 gap-4 md:grid-cols-4">
          <div
            v-for="item in statItems"
            :key="item.label"
            class="rounded-xl bg-white p-5 shadow-sm"
          >
            <a-statistic :title="item.label" :value="item.value" />
          </div>
        </div>
      </DataState>
    </section>

    <section>
      <div class="mb-4 flex items-center justify-between">
        <h2 class="text-xl font-semibold">Latest open internships</h2>
        <router-link :to="{ name: 'internships' }">See all</router-link>
      </div>
      <DataState
        :loading="latest.loading.value"
        :error="latest.error.value"
        :empty="internships.latest.length === 0"
        empty-title="No open internships right now"
        @retry="latest.execute()"
      >
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <InternshipCard
            v-for="item in internships.latest"
            :key="item.id"
            :internship="item"
            :show-favorite="isStudent"
            @open="router.push({ name: 'internship', params: { id: $event } })"
            @favorite="toggle"
          />
        </div>
      </DataState>
    </section>
  </div>
</template>
