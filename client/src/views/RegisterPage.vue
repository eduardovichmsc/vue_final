<script setup>
import { reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../store/auth.js'
import { useRequest } from '../composables/useRequest.js'
import { useFormRules } from '../composables/useFormRules.js'
import { useOptions } from '../composables/useOptions.js'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const { CITIES, FIELDS } = useOptions()
const { required, email, password, confirmPassword, url } = useFormRules()

const form = reactive({
  role: route.query.role === 'EMPLOYER' ? 'EMPLOYER' : 'STUDENT',
  fullName: '',
  email: '',
  password: '',
  confirm: '',
  university: '',
  course: 1,
  specialty: '',
  skills: [],
  companyName: '',
  city: undefined,
  industry: undefined,
  website: '',
})

const rules = {
  fullName: [required('Full name')],
  email: [required('Email'), email],
  password: [required('Password'), password],
  confirm: [required('Password confirmation'), confirmPassword(() => form.password)],
  university: [required('University')],
  course: [required('Course')],
  specialty: [required('Specialty')],
  companyName: [required('Company name')],
  city: [required('City')],
  industry: [required('Industry')],
  website: [url],
}

function payload() {
  const { confirm: _confirm, ...data } = form
  return data
}

const { loading, error, execute } = useRequest(() => auth.register(payload()))

async function onSubmit() {
  const user = await execute()
  if (user) router.push(route.query.redirect || auth.homeRoute)
}
</script>

<template>
  <div class="mx-auto max-w-xl">
    <a-card :bordered="false" class="shadow-sm">
      <h1 class="mb-1 text-2xl font-semibold">Create an account</h1>
      <p class="mb-6 text-gray-500">
        Students find internships, companies find motivated students.
      </p>

      <a-alert v-if="error" type="error" :message="error" show-icon class="mb-4" />

      <a-form :model="form" :rules="rules" layout="vertical" @finish="onSubmit">
        <a-form-item label="I am" name="role">
          <a-radio-group v-model:value="form.role" button-style="solid" class="w-full">
            <a-radio-button value="STUDENT" class="w-1/2 text-center">Student</a-radio-button>
            <a-radio-button value="EMPLOYER" class="w-1/2 text-center">Employer</a-radio-button>
          </a-radio-group>
        </a-form-item>

        <a-form-item label="Full name" name="fullName">
          <a-input v-model:value="form.fullName" />
        </a-form-item>
        <a-form-item label="Email" name="email">
          <a-input v-model:value="form.email" autocomplete="email" />
        </a-form-item>
        <div class="grid gap-x-4 md:grid-cols-2">
          <a-form-item label="Password" name="password">
            <a-input-password v-model:value="form.password" autocomplete="new-password" />
          </a-form-item>
          <a-form-item label="Confirm password" name="confirm">
            <a-input-password v-model:value="form.confirm" autocomplete="new-password" />
          </a-form-item>
        </div>

        <template v-if="form.role === 'STUDENT'">
          <a-divider orientation="left" plain>Student profile</a-divider>
          <div class="grid gap-x-4 md:grid-cols-[1fr_120px]">
            <a-form-item label="University" name="university">
              <a-input v-model:value="form.university" placeholder="KBTU" />
            </a-form-item>
            <a-form-item label="Course" name="course">
              <a-input-number v-model:value="form.course" :min="1" :max="6" class="w-full" />
            </a-form-item>
          </div>
          <a-form-item label="Specialty" name="specialty">
            <a-input v-model:value="form.specialty" placeholder="Information Systems" />
          </a-form-item>
          <a-form-item label="Skills" name="skills">
            <a-select
              v-model:value="form.skills"
              mode="tags"
              placeholder="Type a skill and press Enter"
            />
          </a-form-item>
        </template>

        <template v-else>
          <a-divider orientation="left" plain>Company</a-divider>
          <a-form-item label="Company name" name="companyName">
            <a-input v-model:value="form.companyName" />
          </a-form-item>
          <div class="grid gap-x-4 md:grid-cols-2">
            <a-form-item label="City" name="city">
              <a-select v-model:value="form.city" :options="CITIES" placeholder="Select city" />
            </a-form-item>
            <a-form-item label="Industry" name="industry">
              <a-select
                v-model:value="form.industry"
                :options="FIELDS"
                placeholder="Select industry"
              />
            </a-form-item>
          </div>
          <a-form-item label="Website" name="website">
            <a-input v-model:value="form.website" placeholder="https://" />
          </a-form-item>
        </template>

        <a-button type="primary" html-type="submit" block :loading="loading"
          >Create account</a-button
        >
      </a-form>

      <p class="mt-4 text-center text-sm text-gray-500">
        Already have an account?
        <router-link :to="{ name: 'login', query: route.query }">Log in</router-link>
      </p>
    </a-card>
  </div>
</template>
