<script setup>
import { reactive, ref, watch } from 'vue'
import { useApplicationsStore } from '../store/applications.js'
import { useRequest } from '../composables/useRequest.js'
import { useFormRules } from '../composables/useFormRules.js'

const props = defineProps({
  open: { type: Boolean, default: false },
  internship: { type: Object, required: true },
})
const emit = defineEmits(['update:open', 'applied'])

const applications = useApplicationsStore()
const { required, min, max } = useFormRules()
const formRef = ref()
const form = reactive({ message: '' })
const rules = { message: [required('Cover message'), min(10, 'Message'), max(1000, 'Message')] }

const { loading, error, execute } = useRequest(() =>
  applications.apply(props.internship.id, form.message),
)

watch(
  () => props.open,
  (open) => {
    if (open) {
      form.message = ''
      error.value = null
      formRef.value?.clearValidate()
    }
  },
)

async function submit() {
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  const application = await execute()
  if (application) {
    emit('applied', application)
    emit('update:open', false)
  }
}
</script>

<template>
  <a-modal
    :open="open"
    :title="`Apply: ${internship.title}`"
    ok-text="Send application"
    :confirm-loading="loading"
    @ok="submit"
    @cancel="emit('update:open', false)"
  >
    <p class="mb-4 text-gray-500">
      Your profile is sent together with this message to <b>{{ internship.company.name }}</b>.
    </p>
    <a-alert v-if="error" type="error" :message="error" show-icon class="mb-4" />
    <a-form ref="formRef" :model="form" :rules="rules" layout="vertical">
      <a-form-item label="Why are you interested?" name="message">
        <a-textarea
          v-model:value="form.message"
          :rows="5"
          show-count
          :maxlength="1000"
          placeholder="Tell the company about yourself and why this internship fits you"
        />
      </a-form-item>
    </a-form>
  </a-modal>
</template>
