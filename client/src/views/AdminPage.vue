<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import dayjs from 'dayjs'
import { message } from 'ant-design-vue'
import { useAuthStore } from '../store/auth.js'
import { useRequest } from '../composables/useRequest.js'
import { usePagination } from '../composables/usePagination.js'
import { useDebounce } from '../composables/useDebounce.js'
import { deleteUser, getUsers } from '../actions/admin.js'
import { deleteInternship, getInternships } from '../actions/internships.js'
import PageHeader from '../components/PageHeader.vue'
import DataState from '../components/DataState.vue'
import StatusTag from '../components/StatusTag.vue'
import ConfirmAction from '../components/ConfirmAction.vue'
import UserAvatar from '../components/UserAvatar.vue'

const auth = useAuthStore()
const activeTab = ref('users')

const roleFilter = ref('ALL')
const userSearch = ref('')
const debouncedSearch = useDebounce(userSearch, 400)
const userPage = usePagination({ page: 1, limit: 10 })
const users = useRequest(() =>
  getUsers({
    page: userPage.page.value,
    limit: userPage.limit.value,
    ...(roleFilter.value !== 'ALL' ? { role: roleFilter.value } : {}),
    ...(debouncedSearch.value.trim() ? { search: debouncedSearch.value.trim() } : {}),
  }),
)
const ROLE_LABELS = { ALL: 'All', STUDENT: 'Students', EMPLOYER: 'Employers', ADMIN: 'Admins' }
const roleOptions = computed(() =>
  Object.entries(ROLE_LABELS).map(([value, label]) => ({
    value,
    label: `${label} (${users.data.value?.counts[value] ?? 0})`,
  })),
)
watch([roleFilter, debouncedSearch], () => {
  if (userPage.page.value !== 1) userPage.onChange(1)
  else users.execute()
})
watch([userPage.page, userPage.limit], () => users.execute())
const ROLE_COLORS = { STUDENT: 'blue', EMPLOYER: 'purple', ADMIN: 'gold' }
const userColumns = [
  { title: 'Name', key: 'name' },
  { title: 'Role', key: 'role', width: 110 },
  { title: 'Activity', key: 'activity', width: 160 },
  { title: 'Joined', key: 'joined', width: 130 },
  { title: '', key: 'actions', width: 100, align: 'right' },
]

async function removeUser(user) {
  try {
    await deleteUser(user.id)
    message.success(`${user.fullName} deleted`)
    const res = await users.execute()
    if (res && res.items.length === 0 && userPage.page.value > 1)
      userPage.onChange(userPage.page.value - 1)
    internships.execute()
  } catch (e) {
    message.error(e.message)
  }
}

const { page, limit, onChange } = usePagination({ page: 1, limit: 10 })
const internships = useRequest(() => getInternships({ page: page.value, limit: limit.value }))
const internshipColumns = [
  { title: 'Internship', key: 'title' },
  { title: 'Company', key: 'company', width: 200 },
  { title: 'Status', key: 'status', width: 100 },
  { title: 'Applicants', key: 'applicants', width: 110, align: 'center' },
  { title: '', key: 'actions', width: 100, align: 'right' },
]

async function removeInternship(item) {
  try {
    await deleteInternship(item.id)
    message.success('Internship deleted')
    internships.execute()
  } catch (e) {
    message.error(e.message)
  }
}

watch([page, limit], () => internships.execute())

onMounted(() => {
  users.execute()
  internships.execute()
})
</script>

<template>
  <div>
    <PageHeader title="Admin" subtitle="Moderate users and internships" />

    <a-tabs v-model:active-key="activeTab">
      <a-tab-pane key="users" tab="Users">
        <DataState
          :loading="users.loading.value && !users.data.value"
          :error="users.error.value"
          @retry="users.execute()"
        >
          <div class="mb-4 flex flex-wrap items-center gap-3">
            <a-segmented v-model:value="roleFilter" :options="roleOptions" />
            <a-input-search
              v-model:value="userSearch"
              placeholder="Search by name or email"
              allow-clear
              class="max-w-xs"
            />
          </div>
          <div class="overflow-x-auto rounded-xl bg-white shadow-sm">
            <a-table
              :columns="userColumns"
              :data-source="users.data.value?.items ?? []"
              row-key="id"
              :loading="users.loading.value"
              :pagination="{
                current: userPage.page.value,
                pageSize: userPage.limit.value,
                total: users.data.value?.total ?? 0,
              }"
              @change="(p) => userPage.onChange(p.current, p.pageSize)"
            >
              <template #bodyCell="{ column, record }">
                <div v-if="column.key === 'name'" class="flex items-center gap-3">
                  <UserAvatar :src="record.avatarUrl" :name="record.fullName" />
                  <div>
                    <div class="font-medium">{{ record.fullName }}</div>
                    <div class="text-xs text-gray-500">
                      {{ record.email
                      }}<span v-if="record.company"> · {{ record.company.name }}</span>
                    </div>
                  </div>
                </div>
                <template v-else-if="column.key === 'role'">
                  <a-tag :color="ROLE_COLORS[record.role]">{{ record.role }}</a-tag>
                </template>
                <template v-else-if="column.key === 'activity'">
                  <span v-if="record.role === 'EMPLOYER'"
                    >{{ record.internshipsCount }} internships</span
                  >
                  <span v-else-if="record.role === 'STUDENT'"
                    >{{ record.applicationsCount }} applications</span
                  >
                  <span v-else class="text-gray-400">—</span>
                </template>
                <template v-else-if="column.key === 'joined'">{{
                  dayjs(record.createdAt).format('D MMM YYYY')
                }}</template>
                <template v-else-if="column.key === 'actions'">
                  <ConfirmAction
                    :title="`Delete ${record.fullName}? All their data will be removed.`"
                    ok-text="Delete"
                    :disabled="record.id === auth.user?.id"
                    @confirm="removeUser(record)"
                  >
                    <a-button size="small" danger :disabled="record.id === auth.user?.id"
                      >Delete</a-button
                    >
                  </ConfirmAction>
                </template>
              </template>
            </a-table>
          </div>
        </DataState>
      </a-tab-pane>

      <a-tab-pane key="internships" :tab="`Internships (${internships.data.value?.total ?? '…'})`">
        <DataState
          :loading="internships.loading.value && !internships.data.value"
          :error="internships.error.value"
          @retry="internships.execute()"
        >
          <div class="overflow-x-auto rounded-xl bg-white shadow-sm">
            <a-table
              :columns="internshipColumns"
              :data-source="internships.data.value?.items ?? []"
              row-key="id"
              :loading="internships.loading.value"
              :pagination="{
                current: page,
                pageSize: limit,
                total: internships.data.value?.total ?? 0,
              }"
              @change="(p) => onChange(p.current, p.pageSize)"
            >
              <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'title'">
                  <router-link
                    :to="{ name: 'internship', params: { id: record.id } }"
                    class="font-medium"
                  >
                    {{ record.title }}
                  </router-link>
                </template>
                <template v-else-if="column.key === 'company'">
                  <router-link :to="{ name: 'company', params: { id: record.company.id } }">
                    {{ record.company.name }}
                  </router-link>
                </template>
                <template v-else-if="column.key === 'status'">
                  <StatusTag :status="record.isExpired ? 'CLOSED' : 'OPEN'" />
                </template>
                <template v-else-if="column.key === 'applicants'">{{
                  record.applicationsCount
                }}</template>
                <template v-else-if="column.key === 'actions'">
                  <ConfirmAction
                    title="Delete this internship and its applications?"
                    ok-text="Delete"
                    @confirm="removeInternship(record)"
                  >
                    <a-button size="small" danger>Delete</a-button>
                  </ConfirmAction>
                </template>
              </template>
            </a-table>
          </div>
        </DataState>
      </a-tab-pane>
    </a-tabs>
  </div>
</template>
