<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: { type: String, required: true },
})

const STATUS = {
  PENDING: { color: 'processing', label: 'Under review' },
  ACCEPTED: { color: 'success', label: 'Accepted' },
  REJECTED: { color: 'error', label: 'Rejected' },
  OPEN: { color: 'green', label: 'Open' },
  CLOSED: { color: 'default', label: 'Closed' },
}

const view = computed(() => STATUS[props.status] ?? { color: 'default', label: props.status })
</script>

<template>
  <a-tag :color="view.color" class="m-0">{{ view.label }}</a-tag>
</template>
