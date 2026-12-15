import { defineStore } from 'pinia'
import * as notificationsApi from '../actions/notifications.js'

const POLL_MS = 15000
let timer = null

export const useNotificationsStore = defineStore('notifications', {
  state: () => ({
    items: [],
    unreadCount: 0,
  }),

  actions: {
    async fetch() {
      const res = await notificationsApi.getNotifications()
      this.items = res.items
      this.unreadCount = res.unreadCount
      return res
    },

    startPolling() {
      if (timer) return
      this.fetch().catch(() => {})
      timer = setInterval(() => this.fetch().catch(() => {}), POLL_MS)
    },

    stopPolling() {
      clearInterval(timer)
      timer = null
    },

    async markRead(id) {
      const item = this.items.find((n) => n.id === id)
      if (!item || item.read) return
      await notificationsApi.markNotificationRead(id)
      item.read = true
      this.unreadCount = Math.max(0, this.unreadCount - 1)
    },

    async markAllRead() {
      await notificationsApi.markAllNotificationsRead()
      this.items.forEach((n) => (n.read = true))
      this.unreadCount = 0
    },
  },
})
