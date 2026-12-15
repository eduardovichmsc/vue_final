<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  src: { type: String, default: null },
  name: { type: String, default: '' },
  size: { type: [Number, String], default: 'default' },
  shape: { type: String, default: 'circle' },
})

const COLORS = ['#1677ff', '#722ed1', '#13a8a8', '#eb2f96', '#fa8c16', '#52c41a', '#2f54eb']

const broken = ref(false)
watch(
  () => props.src,
  () => (broken.value = false),
)

const initials = computed(
  () =>
    props.name
      .split(' ')
      .filter(Boolean)
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || '?',
)
const color = computed(() => {
  const sum = [...props.name].reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
  return COLORS[sum % COLORS.length]
})
const showImage = computed(() => !!props.src && !broken.value)

function onError() {
  broken.value = true
  return false
}
</script>

<template>
  <a-avatar
    :src="showImage ? src : undefined"
    :size="size"
    :shape="shape"
    :alt="name"
    :style="showImage ? undefined : { backgroundColor: color }"
    class="shrink-0"
    :load-error="onError"
  >
    <span :class="{ 'p-2': !showImage }">{{ initials }}</span>
  </a-avatar>
</template>
