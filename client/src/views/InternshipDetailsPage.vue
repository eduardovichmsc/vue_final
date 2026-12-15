<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import dayjs from 'dayjs'
import { message } from 'ant-design-vue'
import { useInternshipsStore } from '../store/internships.js'
import { useRequest } from '../composables/useRequest.js'
import { useAuth } from '../composables/useAuth.js'
import { useOptions } from '../composables/useOptions.js'
import { useFavoriteToggle } from '../composables/useFavoriteToggle.js'
import DataState from '../components/DataState.vue'
import StatusTag from '../components/StatusTag.vue'
import ApplyModal from '../components/ApplyModal.vue'

const route = useRoute()
const store = useInternshipsStore()
const { isAuth, isStudent } = useAuth()
const { formatLabel, formatSalary } = useOptions()
const { toggle, pendingId } = useFavoriteToggle()

const applyOpen = ref(false)
const { loading, error, execute } = useRequest((id) => store.fetchOne(id))

watch(
  () => route.params.id,
  (id) => {
    if (id && route.name === 'internship') execute(id)
  },
  { immediate: true },
)

const internship = computed(() => store.current)
const deadline = computed(() =>
  internship.value ? dayjs(internship.value.deadline).format('D MMMM YYYY') : '',
)

function onApplied() {
  message.success('Application sent! Track it under "My applications".')
  execute(route.params.id)
}
</script>

<template>
  <DataState
    :loading="loading && !internship"
    :error="error"
    :rows="8"
    @retry="execute(route.params.id)"
  >
    <div v-if="internship" class="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div class="flex flex-col gap-6">
        <a-breadcrumb>
          <a-breadcrumb-item
            ><router-link :to="{ name: 'internships' }">Internships</router-link></a-breadcrumb-item
          >
          <a-breadcrumb-item>{{ internship.title }}</a-breadcrumb-item>
        </a-breadcrumb>

        <div class="rounded-xl bg-white p-6 shadow-sm">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 class="text-2xl font-semibold">{{ internship.title }}</h1>
              <router-link
                :to="{ name: 'company', params: { id: internship.company.id } }"
                class="text-gray-500"
              >
                {{ internship.company.name }}
              </router-link>
            </div>
            <StatusTag :status="internship.isExpired ? 'CLOSED' : 'OPEN'" />
          </div>

          <div class="mt-4 flex flex-wrap gap-2">
            <a-tag><EnvironmentOutlined /> {{ internship.city }}</a-tag>
            <a-tag>{{ formatLabel(internship.format) }}</a-tag>
            <a-tag color="blue">{{ internship.field }}</a-tag>
          </div>

          <h2 class="mt-6 mb-2 text-lg font-semibold">About the internship</h2>
          <p class="whitespace-pre-line text-gray-700">{{ internship.description }}</p>

          <h2 class="mt-6 mb-2 text-lg font-semibold">Requirements</h2>
          <ul class="list-disc space-y-1 pl-5 text-gray-700">
            <li v-for="(req, index) in internship.requirements" :key="index">{{ req }}</li>
          </ul>
        </div>
      </div>

      <aside class="flex flex-col gap-4">
        <div class="rounded-xl bg-white p-6 shadow-sm lg:sticky lg:top-24">
          <div
            class="text-xl font-semibold"
            :class="internship.paid ? 'text-green-700' : 'text-gray-600'"
          >
            {{ formatSalary(internship) }}
          </div>
          <a-descriptions :column="1" size="small" class="mt-4">
            <a-descriptions-item label="Deadline">{{ deadline }}</a-descriptions-item>
            <a-descriptions-item label="Applicants">{{
              internship.applicationsCount
            }}</a-descriptions-item>
          </a-descriptions>

          <div class="mt-4 flex flex-col gap-2">
            <template v-if="isStudent">
              <a-tooltip :title="internship.applyBlockedReason">
                <a-button
                  type="primary"
                  size="large"
                  block
                  :disabled="!internship.canApply"
                  @click="applyOpen = true"
                >
                  {{ internship.applied ? 'Already applied' : 'Apply now' }}
                </a-button>
              </a-tooltip>
              <a-button block :loading="pendingId === internship.id" @click="toggle(internship)">
                <StarFilled v-if="internship.favorite" class="text-amber-400" />
                <StarOutlined v-else />
                {{ internship.favorite ? 'In favorites' : 'Add to favorites' }}
              </a-button>
              <router-link
                v-if="internship.applied"
                :to="{ name: 'student-applications' }"
                class="text-center"
              >
                View my applications
              </router-link>
            </template>

            <router-link
              v-else-if="!isAuth"
              :to="{ name: 'login', query: { redirect: route.fullPath } }"
            >
              <a-button type="primary" size="large" block>Log in to apply</a-button>
            </router-link>

            <template v-else-if="internship.canManage">
              <router-link :to="{ name: 'employer-applicants', params: { id: internship.id } }">
                <a-button type="primary" block>View applicants</a-button>
              </router-link>
              <router-link
                :to="{ name: 'employer-internship-edit', params: { id: internship.id } }"
              >
                <a-button block>Edit</a-button>
              </router-link>
            </template>

            <a-alert
              v-else
              type="info"
              message="Only students can apply to internships."
              show-icon
            />
          </div>
        </div>
      </aside>

      <ApplyModal
        v-if="isStudent"
        v-model:open="applyOpen"
        :internship="internship"
        @applied="onApplied"
      />
    </div>
  </DataState>
</template>
