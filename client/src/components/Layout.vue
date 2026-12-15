<script setup>
import AppHeader from './AppHeader.vue'
import AppFooter from './AppFooter.vue'
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <slot name="header">
      <AppHeader />
    </slot>
    <main class="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
      <slot />
    </main>
    <slot name="footer">
      <AppFooter />
    </slot>
  </div>
</template>
