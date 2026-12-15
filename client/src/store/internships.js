import { defineStore } from 'pinia'
import * as internshipsApi from '../actions/internships.js'

export const useInternshipsStore = defineStore('internships', {
  state: () => ({
    list: [],
    total: 0,
    latest: [],
    current: null,
    requestedId: null,
    mine: [],
    mineTotals: { total: 0, open: 0, applicants: 0 },
  }),

  actions: {
    async fetchList(params) {
      const res = await internshipsApi.getInternships(params)
      this.list = res.items
      this.total = res.total
      return res
    },

    async fetchLatest() {
      const res = await internshipsApi.getInternships({ limit: 6, onlyOpen: true })
      this.latest = res.items
      return res.items
    },

    async fetchOne(id) {
      if (this.current?.id !== Number(id)) this.current = null
      this.requestedId = Number(id)
      const internship = await internshipsApi.getInternship(id)
      if (this.requestedId === internship.id) this.current = internship
      return internship
    },

    async fetchMine() {
      const res = await internshipsApi.getMyInternships()
      this.mine = res.items
      this.mineTotals = res.totals
      return res
    },

    async create(data) {
      return internshipsApi.createInternship(data)
    },

    async update(id, data) {
      const updated = await internshipsApi.updateInternship(id, data)
      this.replace(updated)
      return updated
    },

    async remove(id) {
      await internshipsApi.deleteInternship(id)
      this.list = this.list.filter((i) => i.id !== id)
      await this.fetchMine()
    },

    replace(internship) {
      const swap = (items) => items.map((i) => (i.id === internship.id ? internship : i))
      this.list = swap(this.list)
      this.latest = swap(this.latest)
      this.mine = swap(this.mine)
      if (this.current?.id === internship.id) this.current = internship
    },
  },
})
