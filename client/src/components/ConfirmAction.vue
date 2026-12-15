<script setup>
defineProps({
  title: { type: String, default: 'Are you sure?' },
  okText: { type: String, default: 'Yes' },
  danger: { type: Boolean, default: true },
  disabled: { type: Boolean, default: false },
})
const emit = defineEmits(['confirm'])
</script>

<template>
  <a-popconfirm
    :title="title"
    :ok-text="okText"
    cancel-text="Cancel"
    :ok-button-props="{ danger }"
    :disabled="disabled"
    @confirm="emit('confirm')"
  >
    <slot :disabled="disabled" />
  </a-popconfirm>
</template>
