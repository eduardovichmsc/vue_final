import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'

function copyWithTextarea(text) {
  const area = document.createElement('textarea')
  area.value = text
  document.body.append(area)
  area.select()
  const ok = document.execCommand('copy')
  area.remove()
  return ok
}

export function useShare() {
  const router = useRouter()

  async function copyLink(to) {
    const link = new URL(router.resolve(to).href, window.location.origin).href
    try {
      await navigator.clipboard.writeText(link)
    } catch {
      if (!copyWithTextarea(link)) return message.error('Could not copy the link')
    }
    message.success('Link copied')
  }

  return { copyLink }
}
