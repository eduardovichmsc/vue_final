<script setup>
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { useInternshipsStore } from '../store/internships.js'
import { useRequest } from '../composables/useRequest.js'
import PageHeader from '../components/PageHeader.vue'
import DataState from '../components/DataState.vue'
import InternshipForm from '../components/InternshipForm.vue'

const route = useRoute()
const router = useRouter()
const store = useInternshipsStore()

const isEdit = computed(() => route.name === 'employer-internship-edit')
const load = useRequest((id) => store.fetchOne(id))
const save = useRequest((payload) =>
  isEdit.value ? store.update(Number(route.params.id), payload) : store.create(payload),
)

watch(
  () => route.params.id,
  async (id) => {
    if (!isEdit.value || !id) return
    const internship = await load.execute(id)
    if (internship && !internship.canManage) {
      router.replace({ name: 'forbidden' })
    }
  },
  { immediate: true },
)

const initial = computed(() => (isEdit.value ? store.current : null))

async function onSubmit(payload) {
  const saved = await save.execute(payload)
  if (!saved) return
  message.success(isEdit.value ? 'Internship updated' : 'Internship published')
  router.push({ name: 'employer-internships' })
}
</script>

<template>
  <div class="mx-auto max-w-3xl">
    <PageHeader
      :title="isEdit ? 'Edit internship' : 'New internship'"
      subtitle="Remember: no experience required — describe what the student will learn."
    />
    <a-card :bordered="false" class="shadow-sm">
      <a-alert
        v-if="save.error.value"
        type="error"
        :message="save.error.value"
        show-icon
        class="mb-4"
      />
      <DataState
        :loading="isEdit && load.loading.value"
        :error="isEdit ? load.error.value : null"
        :rows="8"
        @retry="load.execute(route.params.id)"
      >
        <InternshipForm
          :initial="initial"
          :submitting="save.loading.value"
          :submit-text="isEdit ? 'Save changes' : 'Publish internship'"
          @submit="onSubmit"
          @cancel="router.push({ name: 'employer-internships' })"
        />
      </DataState>
    </a-card>
  </div>
</template>
