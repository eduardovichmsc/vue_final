<script setup>
import { reactive, ref, watch } from 'vue'
import { message } from 'ant-design-vue'
import { useAuthStore } from '../store/auth.js'
import { useRequest } from '../composables/useRequest.js'
import { useFormRules } from '../composables/useFormRules.js'
import { useOptions } from '../composables/useOptions.js'
import PageHeader from '../components/PageHeader.vue'
import UserAvatar from '../components/UserAvatar.vue'

const auth = useAuthStore()
const { CITIES, FIELDS } = useOptions()
const { required, url, max } = useFormRules()
const formRef = ref()

const form = reactive({
  fullName: '',
  avatarUrl: '',
  university: '',
  course: 1,
  specialty: '',
  skills: [],
  about: '',
  phone: '',
  githubUrl: '',
  companyName: '',
  city: undefined,
  industry: undefined,
  website: '',
  description: '',
})

watch(
  () => auth.user,
  (user) => {
    if (!user) return
    form.fullName = user.fullName
    form.avatarUrl = user.avatarUrl ?? ''
    if (user.studentProfile) {
      Object.assign(form, {
        ...user.studentProfile,
        phone: user.studentProfile.phone ?? '',
        githubUrl: user.studentProfile.githubUrl ?? '',
      })
    }
    if (user.company) {
      Object.assign(form, {
        companyName: user.company.name,
        city: user.company.city,
        industry: user.company.industry,
        website: user.company.website ?? '',
        description: user.company.description,
      })
    }
  },
  { immediate: true },
)

const rules = {
  fullName: [required('Full name')],
  avatarUrl: [url, max(500, 'Link')],
  university: [required('University')],
  course: [required('Course')],
  specialty: [required('Specialty')],
  about: [max(1000, 'About')],
  githubUrl: [url],
  companyName: [required('Company name')],
  city: [required('City')],
  industry: [required('Industry')],
  website: [url],
  description: [max(1000, 'Description')],
}

const { loading, error, execute } = useRequest(() => auth.updateProfile(form))

async function onSubmit() {
  if (await execute()) message.success('Profile saved')
}
</script>

<template>
  <div class="mx-auto max-w-3xl">
    <PageHeader
      title="Profile"
      :subtitle="
        auth.isStudent
          ? 'Employers see this profile when you apply'
          : 'Students see this on your company page'
      "
    />

    <a-card :bordered="false" class="shadow-sm">
      <a-alert v-if="error" type="error" :message="error" show-icon class="mb-4" />

      <a-form ref="formRef" :model="form" :rules="rules" layout="vertical" @finish="onSubmit">
        <a-form-item label="Email">
          <a-input :value="auth.user?.email" disabled />
        </a-form-item>
        <a-form-item label="Full name" name="fullName">
          <a-input v-model:value="form.fullName" />
        </a-form-item>
        <div class="flex items-start gap-4">
          <UserAvatar :src="form.avatarUrl || null" :name="form.fullName" :size="64" class="mt-7" />
          <a-form-item
            :label="auth.isStudent ? 'Avatar URL' : 'Avatar / company logo URL'"
            name="avatarUrl"
            class="flex-1"
            :extra="
              auth.isStudent
                ? 'Leave empty to show initials.'
                : 'Shown as the company logo in the catalog and on the company page.'
            "
          >
            <a-input v-model:value="form.avatarUrl" placeholder="https://..." allow-clear />
          </a-form-item>
        </div>

        <template v-if="auth.isStudent">
          <div class="grid gap-x-4 md:grid-cols-[1fr_140px]">
            <a-form-item label="University" name="university">
              <a-input v-model:value="form.university" />
            </a-form-item>
            <a-form-item label="Course" name="course">
              <a-input-number v-model:value="form.course" :min="1" :max="6" class="w-full" />
            </a-form-item>
          </div>
          <a-form-item label="Specialty" name="specialty">
            <a-input v-model:value="form.specialty" />
          </a-form-item>
          <a-form-item label="Skills" name="skills">
            <a-select
              v-model:value="form.skills"
              mode="tags"
              placeholder="Type a skill and press Enter"
            />
          </a-form-item>
          <a-form-item label="About me" name="about">
            <a-textarea v-model:value="form.about" :rows="4" show-count :maxlength="1000" />
          </a-form-item>
          <div class="grid gap-x-4 md:grid-cols-2">
            <a-form-item label="Phone" name="phone">
              <a-input v-model:value="form.phone" placeholder="+7 700 000 00 00" />
            </a-form-item>
            <a-form-item label="GitHub" name="githubUrl">
              <a-input v-model:value="form.githubUrl" placeholder="https://github.com/..." />
            </a-form-item>
          </div>
        </template>

        <template v-else>
          <a-form-item label="Company name" name="companyName">
            <a-input v-model:value="form.companyName" />
          </a-form-item>
          <div class="grid gap-x-4 md:grid-cols-2">
            <a-form-item label="City" name="city">
              <a-select v-model:value="form.city" :options="CITIES" />
            </a-form-item>
            <a-form-item label="Industry" name="industry">
              <a-select v-model:value="form.industry" :options="FIELDS" />
            </a-form-item>
          </div>
          <a-form-item label="Website" name="website">
            <a-input v-model:value="form.website" placeholder="https://" />
          </a-form-item>
          <a-form-item label="About the company" name="description">
            <a-textarea v-model:value="form.description" :rows="4" show-count :maxlength="1000" />
          </a-form-item>
        </template>

        <a-button type="primary" html-type="submit" :loading="loading">Save changes</a-button>
      </a-form>
    </a-card>
  </div>
</template>
