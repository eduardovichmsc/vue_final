<script setup>
import { reactive, ref, watch } from 'vue'
import dayjs from 'dayjs'
import { useFormRules } from '../composables/useFormRules.js'
import { useOptions } from '../composables/useOptions.js'

const props = defineProps({
  initial: { type: Object, default: null },
  submitting: { type: Boolean, default: false },
  submitText: { type: String, default: 'Publish internship' },
})
const emit = defineEmits(['submit', 'cancel'])

const { required, min, max } = useFormRules()
const { FORMATS, FIELDS, CITIES } = useOptions()
const formRef = ref()

const empty = () => ({
  title: '',
  description: '',
  requirements: [],
  city: undefined,
  format: 'ONSITE',
  field: undefined,
  paid: true,
  salary: null,
  deadline: dayjs().add(30, 'day'),
})

const form = reactive(empty())

watch(
  () => props.initial,
  (internship) => {
    if (!internship) return Object.assign(form, empty())
    Object.assign(form, {
      title: internship.title,
      description: internship.description,
      requirements: [...internship.requirements],
      city: internship.city,
      format: internship.format,
      field: internship.field,
      paid: internship.paid,
      salary: internship.salary,
      deadline: dayjs(internship.deadline),
    })
  },
  { immediate: true },
)

const rules = {
  title: [required('Title'), min(5, 'Title'), max(100, 'Title')],
  description: [required('Description'), min(30, 'Description')],
  requirements: [
    {
      type: 'array',
      required: true,
      min: 1,
      message: 'Add at least one requirement',
      trigger: 'change',
    },
  ],
  city: [required('City')],
  format: [required('Format')],
  field: [required('Field')],
  salary: [
    {
      trigger: 'change',
      validator: (_r, value) =>
        form.paid && !(value > 0)
          ? Promise.reject('Salary is required for paid internships')
          : Promise.resolve(),
    },
  ],
  deadline: [
    required('Deadline'),
    {
      trigger: 'change',
      validator: (_r, value) =>
        value && value.isBefore(dayjs(), 'day')
          ? Promise.reject('Deadline must be in the future')
          : Promise.resolve(),
    },
  ],
}

const disabledDate = (current) => current && current.isBefore(dayjs(), 'day')

function onFinish() {
  emit('submit', {
    title: form.title.trim(),
    description: form.description.trim(),
    requirements: form.requirements,
    city: form.city,
    format: form.format,
    field: form.field,
    paid: form.paid,
    salary: form.paid ? form.salary : null,
    deadline: form.deadline.endOf('day').toISOString(),
  })
}
</script>

<template>
  <a-form ref="formRef" :model="form" :rules="rules" layout="vertical" @finish="onFinish">
    <a-form-item label="Title" name="title">
      <a-input v-model:value="form.title" placeholder="Frontend Developer Intern" />
    </a-form-item>

    <a-form-item label="Description" name="description">
      <a-textarea
        v-model:value="form.description"
        :rows="5"
        show-count
        :maxlength="5000"
        placeholder="What will the intern do, who will mentor them, how long does it last?"
      />
    </a-form-item>

    <a-form-item
      label="Requirements"
      name="requirements"
      extra="Type a requirement and press Enter"
    >
      <a-select
        v-model:value="form.requirements"
        mode="tags"
        :open="false"
        placeholder="Basic knowledge of Git"
      />
    </a-form-item>

    <div class="grid gap-x-4 md:grid-cols-3">
      <a-form-item label="City" name="city">
        <a-select v-model:value="form.city" :options="CITIES" placeholder="Select city" />
      </a-form-item>
      <a-form-item label="Format" name="format">
        <a-select v-model:value="form.format" :options="FORMATS" />
      </a-form-item>
      <a-form-item label="Field" name="field">
        <a-select v-model:value="form.field" :options="FIELDS" placeholder="Select field" />
      </a-form-item>
    </div>

    <div class="grid gap-x-4 md:grid-cols-3">
      <a-form-item label="Paid internship" name="paid">
        <a-switch v-model:checked="form.paid" />
      </a-form-item>
      <a-form-item v-if="form.paid" label="Salary, ₸ / month" name="salary">
        <a-input-number
          v-model:value="form.salary"
          :min="1"
          :step="10000"
          class="w-full"
          placeholder="150000"
        />
      </a-form-item>
      <a-form-item label="Application deadline" name="deadline">
        <a-date-picker
          v-model:value="form.deadline"
          :disabled-date="disabledDate"
          class="w-full"
          format="D MMM YYYY"
        />
      </a-form-item>
    </div>

    <div class="flex gap-2">
      <a-button type="primary" html-type="submit" :loading="submitting">{{ submitText }}</a-button>
      <a-button @click="emit('cancel')">Cancel</a-button>
    </div>
  </a-form>
</template>
