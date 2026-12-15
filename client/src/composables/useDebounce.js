import { onBeforeUnmount, ref, watch } from 'vue'

export function useDebounce(source, delay = 400) {
  const debounced = ref(source.value)
  let timer = null

  watch(source, (value) => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      debounced.value = value
    }, delay)
  })

  onBeforeUnmount(() => clearTimeout(timer))

  return debounced
}
