<script setup>
import EmptyState from './EmptyState.vue'

defineProps({
  loading: { type: Boolean, default: false },
  error: { type: String, default: null },
  empty: { type: Boolean, default: false },
  emptyTitle: { type: String, default: 'Nothing found' },
  emptyDescription: { type: String, default: '' },
  rows: { type: Number, default: 4 },
})
const emit = defineEmits(['retry'])
const retry = () => emit('retry')
</script>

<template>
  <div>
    <slot v-if="loading" name="loading">
      <div class="rounded-xl bg-white p-6">
        <a-skeleton active :paragraph="{ rows }" />
      </div>
    </slot>

    <slot v-else-if="error" name="error" :error="error" :retry="retry">
      <a-result status="error" title="Could not load data" :sub-title="error">
        <template #extra>
          <a-button type="primary" @click="retry">Try again</a-button>
        </template>
      </a-result>
    </slot>

    <slot v-else-if="empty" name="empty">
      <EmptyState :title="emptyTitle" :description="emptyDescription" />
    </slot>

    <slot v-else />
  </div>
</template>
