<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import { message } from 'ant-design-vue'
import { useNotificationsStore } from '../store/notifications.js'

dayjs.extend(relativeTime)

const store = useNotificationsStore()
const router = useRouter()
const open = ref(false)

onMounted(() => store.startPolling())

function onOpenChange(value) {
  open.value = value
  if (value) store.fetch().catch(() => {})
}

async function select(item) {
  open.value = false
  store.markRead(item.id).catch(() => {})
  router.push(item.link)
}

async function readAll() {
  try {
    await store.markAllRead()
  } catch (e) {
    message.error(e.message)
  }
}
</script>

<template>
  <a-popover :open="open" trigger="click" placement="bottomRight" @open-change="onOpenChange">
    <template #title>
      <div class="flex items-center justify-between gap-6 py-1">
        <span>Notifications</span>
        <a-button v-if="store.unreadCount" type="link" size="small" class="px-0" @click="readAll">
          Mark all as read
        </a-button>
      </div>
    </template>
    <template #content>
      <div class="-mx-3 max-h-96 w-80 overflow-y-auto">
        <button
          v-for="item in store.items"
          :key="item.id"
          type="button"
          class="flex w-full gap-3 px-3 py-2 text-left hover:bg-gray-50"
          @click="select(item)"
        >
          <span
            class="mt-2 h-2 w-2 shrink-0 rounded-full"
            :class="item.read ? 'bg-transparent' : 'bg-blue-500'"
          />
          <span class="min-w-0">
            <span
              class="block text-sm"
              :class="item.read ? 'text-gray-500' : 'font-medium text-gray-900'"
            >
              {{ item.text }}
            </span>
            <span class="block text-xs text-gray-400">{{ dayjs(item.createdAt).fromNow() }}</span>
          </span>
        </button>
        <a-empty v-if="!store.items.length" description="No notifications yet" class="py-4" />
      </div>
    </template>
    <button
      type="button"
      aria-label="Notifications"
      class="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-0 transition-colors hover:bg-gray-100 hover:text-blue-600"
      :class="open ? 'bg-gray-100 text-blue-600' : 'bg-transparent text-gray-600'"
    >
      <a-badge :count="store.unreadCount" size="small" :offset="[2, -2]">
        <BellOutlined class="flex text-xl leading-none" />
      </a-badge>
    </button>
  </a-popover>
</template>
