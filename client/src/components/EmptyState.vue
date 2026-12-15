<script setup>
defineProps({
  title: { type: String, default: 'Nothing here yet' },
  description: { type: String, default: '' },
})
</script>

<template>
  <div class="rounded-xl bg-white py-12">
    <a-empty :description="null">
      <p class="text-base font-medium text-gray-700">{{ title }}</p>
      <p v-if="description" class="mt-1 text-gray-500">{{ description }}</p>
      <div v-if="$slots.action" class="mt-4">
        <slot name="action" />
      </div>
    </a-empty>
  </div>
</template>
