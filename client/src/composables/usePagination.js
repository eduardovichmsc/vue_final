import { ref } from 'vue'

export function usePagination({ page = 1, limit = 9 } = {}) {
  const currentPage = ref(page)
  const pageSize = ref(limit)

  function onChange(nextPage, nextSize) {
    currentPage.value = nextPage
    if (nextSize) pageSize.value = nextSize
  }

  return { page: currentPage, limit: pageSize, onChange }
}
