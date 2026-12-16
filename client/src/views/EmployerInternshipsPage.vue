<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import dayjs from 'dayjs'
import { message } from 'ant-design-vue'
import { useInternshipsStore } from '../store/internships.js'
import { useRequest } from '../composables/useRequest.js'
import PageHeader from '../components/PageHeader.vue'
import DataState from '../components/DataState.vue'
import StatusTag from '../components/StatusTag.vue'
import ConfirmAction from '../components/ConfirmAction.vue'

const router = useRouter()
const store = useInternshipsStore()
const { loading, error, execute } = useRequest(() => store.fetchMine())
onMounted(execute)

const columns = [
  { title: 'Internship', key: 'title' },
  { title: 'Deadline', key: 'deadline', width: 140 },
  { title: 'Status', key: 'status', width: 100 },
  { title: 'Applicants', key: 'applicants', width: 110, align: 'center' },
  { title: '', key: 'actions', width: 260, align: 'right' },
]

const totals = computed(() => store.mineTotals)

const deletingId = ref(null)
async function remove(id) {
  deletingId.value = id
  try {
    await store.remove(id)
    message.success('Internship deleted')
  } catch (e) {
    message.error(e.message)
  } finally {
    deletingId.value = null
  }
}
</script>

<template>
  <div>
    <PageHeader
      title="My internships"
      :subtitle="`${totals.open} open · ${totals.applicants} applicants in total`"
    >
      <template #extra>
        <router-link :to="{ name: 'employer-internship-new' }">
          <a-button type="primary"><PlusOutlined /> Post internship</a-button>
        </router-link>
      </template>
    </PageHeader>

    <DataState
      :loading="loading"
      :error="error"
      :empty="store.mine.length === 0"
      empty-title="You have not posted any internships yet"
      @retry="execute"
    >
      <template #empty>
        <div class="rounded-xl bg-white py-12">
          <a-empty description="You have not posted any internships yet">
            <router-link :to="{ name: 'employer-internship-new' }">
              <a-button type="primary">Post your first internship</a-button>
            </router-link>
          </a-empty>
        </div>
      </template>

      <div class="overflow-x-auto rounded-xl bg-white shadow-sm">
        <a-table
          :columns="columns"
          :data-source="store.mine"
          row-key="id"
          :pagination="{ pageSize: 10 }"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'title'">
              <router-link
                :to="{ name: 'internship', params: { id: record.id } }"
                class="font-medium"
              >
                {{ record.title }}
              </router-link>
              <div class="text-xs text-gray-500">{{ record.city }} · {{ record.field }}</div>
            </template>
            <template v-else-if="column.key === 'deadline'">{{
              dayjs(record.deadline).format('D MMM YYYY')
            }}</template>
            <template v-else-if="column.key === 'status'">
              <StatusTag :status="record.status" :label="record.statusLabel" />
            </template>
            <template v-else-if="column.key === 'applicants'">
              <a-badge
                :count="record.applicationsCount"
                :show-zero="true"
                :number-style="{ backgroundColor: '#1677ff' }"
              />
            </template>
            <template v-else-if="column.key === 'actions'">
              <div class="flex justify-end gap-2">
                <a-button
                  size="small"
                  @click="router.push({ name: 'employer-applicants', params: { id: record.id } })"
                >
                  Applicants
                </a-button>
                <a-button
                  size="small"
                  @click="
                    router.push({ name: 'employer-internship-edit', params: { id: record.id } })
                  "
                >
                  Edit
                </a-button>
                <ConfirmAction
                  title="Delete this internship? Its applications will be deleted too."
                  ok-text="Delete"
                  @confirm="remove(record.id)"
                >
                  <a-button size="small" danger :loading="deletingId === record.id"
                    >Delete</a-button
                  >
                </ConfirmAction>
              </div>
            </template>
          </template>
        </a-table>
      </div>
    </DataState>
  </div>
</template>
