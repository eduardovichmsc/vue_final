<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: { type: String, required: true },
  label: { type: String, required: true },
})

const COLORS = {
  PENDING: 'processing',
  ACCEPTED: 'success',
  REJECTED: 'error',
  OPEN: 'green',
  CLOSED: 'default',
}

const color = computed(() => COLORS[props.status] ?? 'default')
</script>

<template>
  <a-tag :color="color" class="m-0">{{ label }}</a-tag>
</template>
