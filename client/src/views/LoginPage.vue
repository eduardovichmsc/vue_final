<script setup>
import { reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../store/auth.js'
import { useRequest } from '../composables/useRequest.js'
import { useFormRules } from '../composables/useFormRules.js'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const { required, email } = useFormRules()

const form = reactive({ email: '', password: '' })
const rules = {
  email: [required('Email'), email],
  password: [required('Password')],
}

const { loading, error, execute } = useRequest(() => auth.login(form))

async function onSubmit() {
  const user = await execute()
  if (!user) return
  router.push(route.query.redirect || auth.homeRoute)
}

function fillDemo(account) {
  form.email = account.email
  form.password = 'password123'
}
</script>

<template>
  <div class="mx-auto max-w-md">
    <a-card :bordered="false" class="shadow-sm">
      <h1 class="mb-1 text-2xl font-semibold">Log in</h1>
      <p class="mb-6 text-gray-500">Welcome back! Find your first internship.</p>

      <a-alert v-if="error" type="error" :message="error" show-icon class="mb-4" />

      <a-form :model="form" :rules="rules" layout="vertical" @finish="onSubmit">
        <a-form-item label="Email" name="email">
          <a-input v-model:value="form.email" placeholder="you@example.com" autocomplete="email" />
        </a-form-item>
        <a-form-item label="Password" name="password">
          <a-input-password v-model:value="form.password" autocomplete="current-password" />
        </a-form-item>
        <a-button type="primary" html-type="submit" block :loading="loading">Log in</a-button>
      </a-form>

      <p class="mt-4 text-center text-sm text-gray-500">
        No account yet?
        <router-link :to="{ name: 'register', query: route.query }">Sign up</router-link>
      </p>
    </a-card>
  </div>
</template>
