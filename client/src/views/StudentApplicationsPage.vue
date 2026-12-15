<script setup>
import { computed, ref, watch } from 'vue'
import { message } from 'ant-design-vue'
import { useApplicationsStore } from '../store/applications.js'
import { useRequest } from '../composables/useRequest.js'
import { useOptions } from '../composables/useOptions.js'
import PageHeader from '../components/PageHeader.vue'
import DataState from '../components/DataState.vue'
import ApplicationRow from '../components/ApplicationRow.vue'

const store = useApplicationsStore()
const { STATUSES } = useOptions()
const statusFilter = ref('ALL')
const { data, loading, error, execute } = useRequest(() => store.fetchMine(statusFilter.value))
watch(statusFilter, () => execute(), { immediate: true })

const filterOptions = computed(() => [
  { value: 'ALL', label: `All (${store.counts.ALL})` },
  ...STATUSES.value.map((s) => ({
    value: s.value,
    label: `${s.label} (${store.counts[s.value]})`,
  })),
])

const withdrawingId = ref(null)
async function withdraw(id) {
  withdrawingId.value = id
  try {
    await store.withdraw(id)
    message.success('Application withdrawn')
  } catch (e) {
    message.error(e.message)
  } finally {
    withdrawingId.value = null
  }
}
</script>

<template>
  <div>
    <PageHeader
      title="My applications"
      subtitle="Track the status of every internship you applied to"
    >
      <template #extra>
        <router-link :to="{ name: 'internships' }"
          ><a-button type="primary">Find more</a-button></router-link
        >
      </template>
    </PageHeader>

    <DataState
      :loading="loading && !data"
      :error="error"
      :empty="store.counts.ALL === 0"
      empty-title="You have not applied anywhere yet"
      empty-description="Browse internships and send your first application."
      @retry="execute"
    >
      <div class="mb-6 grid grid-cols-3 gap-4">
        <div class="rounded-xl bg-white p-4 shadow-sm">
          <a-statistic
            title="Under review"
            :value="store.counts.PENDING"
            :value-style="{ color: '#1677ff' }"
          />
        </div>
        <div class="rounded-xl bg-white p-4 shadow-sm">
          <a-statistic
            title="Accepted"
            :value="store.counts.ACCEPTED"
            :value-style="{ color: '#389e0d' }"
          />
        </div>
        <div class="rounded-xl bg-white p-4 shadow-sm">
          <a-statistic
            title="Rejected"
            :value="store.counts.REJECTED"
            :value-style="{ color: '#cf1322' }"
          />
        </div>
      </div>

      <a-segmented v-model:value="statusFilter" :options="filterOptions" class="mb-4" />

      <a-spin :spinning="loading">
        <div class="flex flex-col gap-3">
          <ApplicationRow
            v-for="application in store.mine"
            :key="application.id"
            :application="application"
            mode="student"
            :busy="withdrawingId === application.id"
            @withdraw="withdraw"
          />
          <a-empty v-if="store.mine.length === 0" description="No applications with this status" />
        </div>
      </a-spin>
    </DataState>
  </div>
</template>
