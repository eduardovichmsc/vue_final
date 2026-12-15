<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useAuth } from '../composables/useAuth.js'
import NotificationBell from './NotificationBell.vue'
import UserAvatar from './UserAvatar.vue'

const route = useRoute()
const { user, isAuth, isStudent, isEmployer, isAdmin, logout } = useAuth()
const drawerOpen = ref(false)

const links = computed(() => {
  const items = [
    { to: { name: 'home' }, label: 'Home', name: 'home' },
    { to: { name: 'internships' }, label: 'Internships', name: 'internships' },
  ]
  if (isStudent.value) {
    items.push({
      to: { name: 'student-applications' },
      label: 'My applications',
      name: 'student-applications',
    })
    items.push({
      to: { name: 'student-favorites' },
      label: 'Favorites',
      name: 'student-favorites',
    })
  }
  if (isEmployer.value) {
    items.push({
      to: { name: 'employer-internships' },
      label: 'My internships',
      name: 'employer-internships',
    })
    items.push({
      to: { name: 'employer-internship-new' },
      label: 'Post internship',
      name: 'employer-internship-new',
    })
  }
  if (isAdmin.value) items.push({ to: { name: 'admin' }, label: 'Admin', name: 'admin' })
  return items
})
</script>

<template>
  <header class="sticky top-0 z-20 border-b border-gray-200 bg-white">
    <div class="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4">
      <nav class="hidden flex-1 items-center gap-1 md:flex">
        <router-link
          v-for="link in links"
          :key="link.name"
          :to="link.to"
          class="rounded-md px-3 py-2 text-sm font-medium transition-colors"
          :class="
            route.name === link.name
              ? 'bg-blue-50 text-blue-600'
              : 'text-gray-600 hover:text-blue-600'
          "
        >
          {{ link.label }}
        </router-link>
      </nav>

      <div class="ml-auto hidden items-center gap-2 md:flex">
        <template v-if="isAuth && user">
          <NotificationBell />
          <a-dropdown placement="bottomRight">
            <button
              type="button"
              :aria-label="user.fullName"
              class="flex cursor-pointer rounded-full border-0 bg-transparent p-0 ring-blue-200 transition hover:ring-4"
            >
              <UserAvatar :src="user.avatarUrl" :name="user.fullName" :size="40" />
            </button>
            <template #overlay>
              <a-menu>
                <a-menu-item key="me" disabled class="cursor-default">
                  <div class="font-medium text-gray-900">{{ user.fullName }}</div>
                  <div class="text-xs text-gray-500">{{ user.email }}</div>
                </a-menu-item>
                <a-menu-divider />
                <a-menu-item v-if="!isAdmin" key="profile">
                  <router-link :to="{ name: 'profile' }">Profile</router-link>
                </a-menu-item>
                <a-menu-item key="logout" @click="logout">Log out</a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </template>
        <template v-else>
          <router-link :to="{ name: 'login' }"><a-button>Log in</a-button></router-link>
          <router-link :to="{ name: 'register' }"
            ><a-button type="primary">Sign up</a-button></router-link
          >
        </template>
      </div>

      <div class="ml-auto flex items-center md:hidden">
        <NotificationBell v-if="isAuth && user" />
        <a-button class="md:hidden" type="text" aria-label="Menu" @click="drawerOpen = true">
          <MenuOutlined />
        </a-button>
      </div>
    </div>

    <a-drawer v-model:open="drawerOpen" placement="right" title="Menu" :width="280">
      <div class="flex flex-col gap-1" @click="drawerOpen = false">
        <router-link
          v-for="link in links"
          :key="link.name"
          :to="link.to"
          class="rounded-md px-3 py-2 text-gray-700"
        >
          {{ link.label }}
        </router-link>
        <a-divider />
        <template v-if="isAuth">
          <router-link v-if="!isAdmin" :to="{ name: 'profile' }" class="px-3 py-2 text-gray-700"
            >Profile</router-link
          >
          <a class="px-3 py-2 text-gray-700" @click="logout">Log out</a>
        </template>
        <template v-else>
          <router-link :to="{ name: 'login' }" class="px-3 py-2 text-gray-700">Log in</router-link>
          <router-link :to="{ name: 'register' }" class="px-3 py-2 text-gray-700"
            >Sign up</router-link
          >
        </template>
      </div>
    </a-drawer>
  </header>
</template>
