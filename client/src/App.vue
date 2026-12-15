<script setup>
import BaseLayout from './components/Layout.vue'

const theme = { token: { colorPrimary: '#1677ff', borderRadius: 8 } }
</script>

<template>
  <a-config-provider :theme="theme">
    <BaseLayout>
      <router-view v-slot="{ Component }">
        <keep-alive include="InternshipsPage">
          <component :is="Component" />
        </keep-alive>
      </router-view>
    </BaseLayout>
  </a-config-provider>
</template>
