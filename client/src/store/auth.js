import { defineStore } from 'pinia'
import * as authApi from '../actions/auth.js'
import { useInternshipsStore } from './internships.js'
import { useApplicationsStore } from './applications.js'
import { useFavoritesStore } from './favorites.js'
import { useNotificationsStore } from './notifications.js'

function resetUserData() {
  useInternshipsStore().$reset()
  useApplicationsStore().$reset()
  useFavoritesStore().$reset()
  const notifications = useNotificationsStore()
  notifications.stopPolling()
  notifications.$reset()
}

const HOME_BY_ROLE = {
  STUDENT: { name: 'internships' },
  EMPLOYER: { name: 'employer-internships' },
  ADMIN: { name: 'admin' },
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('token'),
    user: null,
  }),

  getters: {
    isAuth: (s) => !!s.token,
    role: (s) => s.user?.role ?? null,
    isStudent: (s) => s.user?.role === 'STUDENT',
    isEmployer: (s) => s.user?.role === 'EMPLOYER',
    isAdmin: (s) => s.user?.role === 'ADMIN',
    homeRoute: (s) => HOME_BY_ROLE[s.user?.role] ?? { name: 'home' },
  },

  actions: {
    setSession({ accessToken, user }) {
      if (this.user?.id !== user.id) resetUserData()
      this.token = accessToken
      this.user = user
      localStorage.setItem('token', accessToken)
    },

    async login(data) {
      const res = await authApi.login(data)
      this.setSession(res)
      return res.user
    },

    async register(data) {
      const res = await authApi.register(data)
      this.setSession(res)
      return res.user
    },

    async fetchMe() {
      this.user = await authApi.me()
      return this.user
    },

    async updateProfile(data) {
      this.user = await authApi.updateMe(data)
      return this.user
    },

    logout() {
      this.token = null
      this.user = null
      localStorage.removeItem('token')
      resetUserData()
    },
  },
})
