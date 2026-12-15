<script setup>
defineProps({
  title: { type: String, default: '' },
  subtitle: { type: String, default: '' },
})
</script>

<template>
  <div class="mb-6">
    <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div>
        <slot name="title">
          <h1 class="text-2xl font-semibold text-gray-900">{{ title }}</h1>
        </slot>
        <p v-if="subtitle" class="mt-1 text-gray-500">{{ subtitle }}</p>
      </div>
      <div v-if="$slots.extra" class="flex flex-wrap gap-2">
        <slot name="extra" />
      </div>
    </div>
    <slot />
  </div>
</template>
