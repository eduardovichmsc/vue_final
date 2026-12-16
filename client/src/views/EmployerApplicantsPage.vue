<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { useApplicationsStore } from '../store/applications.js'
import { useRequest } from '../composables/useRequest.js'
import { useOptions } from '../composables/useOptions.js'
import PageHeader from '../components/PageHeader.vue'
import DataState from '../components/DataState.vue'
import ApplicationRow from '../components/ApplicationRow.vue'
import DecisionModal from '../components/DecisionModal.vue'

const route = useRoute()
const router = useRouter()
const applications = useApplicationsStore()
const { STATUSES } = useOptions()
const statusFilter = ref('ALL')

const { data, loading, error, execute } = useRequest(async () => {
  try {
    return await applications.fetchForInternship(route.params.id, statusFilter.value)
  } catch (e) {
    if (e.status === 403) router.replace({ name: 'forbidden' })
    throw e
  }
})

watch(
  () => route.params.id,
  () => (statusFilter.value = 'ALL'),
)
watch(
  [() => route.params.id, statusFilter],
  ([id]) => {
    if (id && route.name === 'employer-applicants') execute()
  },
  { immediate: true },
)

const counts = computed(() => applications.forInternshipCounts)
const filterOptions = computed(() => [
  { value: 'ALL', label: `All (${counts.value.ALL})` },
  ...STATUSES.value.map((s) => ({
    value: s.value,
    label: `${s.label} (${counts.value[s.value]})`,
  })),
])

const decision = ref({ open: false, application: null, status: 'ACCEPTED' })
function changeStatus({ id, status }) {
  decision.value = {
    open: true,
    application: applications.forInternship.find((a) => a.id === id),
    status,
  }
}
function onDecided(updated) {
  message.success(
    updated.status === 'ACCEPTED'
      ? 'Candidate accepted, the student is notified'
      : 'Candidate rejected, the student is notified',
  )
  execute()
}
</script>

<template>
  <div>
    <PageHeader title="Applicants" :subtitle="data?.internship.title ?? ''">
      <template #extra>
        <a-button @click="router.push({ name: 'employer-internships' })"
          ><ArrowLeftOutlined /> Back</a-button
        >
      </template>
    </PageHeader>

    <DataState
      :loading="loading && !data"
      :error="error"
      :empty="counts.ALL === 0"
      empty-title="No applications yet"
      empty-description="Students who apply will appear here."
      @retry="execute"
    >
      <a-segmented v-model:value="statusFilter" :options="filterOptions" class="mb-4" />

      <a-spin :spinning="loading">
        <div class="flex flex-col gap-3">
          <ApplicationRow
            v-for="application in applications.forInternship"
            :key="application.id"
            :application="application"
            mode="employer"
            @change-status="changeStatus"
          />
          <a-empty
            v-if="applications.forInternship.length === 0"
            description="No applications with this status"
          />
        </div>
      </a-spin>
      <DecisionModal
        v-model:open="decision.open"
        :application="decision.application"
        :status="decision.status"
        @decided="onDecided"
      />
    </DataState>
  </div>
</template>
