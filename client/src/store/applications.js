import { defineStore } from 'pinia'
import * as applicationsApi from '../actions/applications.js'

const emptyCounts = () => ({ ALL: 0, PENDING: 0, ACCEPTED: 0, REJECTED: 0 })

export const useApplicationsStore = defineStore('applications', {
  state: () => ({
    mine: [],
    counts: emptyCounts(),
    filters: [],
    forInternship: [],
    forInternshipCounts: emptyCounts(),
    forInternshipFilters: [],
  }),

  actions: {
    async fetchMine(status) {
      const res = await applicationsApi.getMyApplications(status)
      this.mine = res.items
      this.counts = res.counts
      this.filters = res.filters
      return res
    },

    async apply(internshipId, message) {
      return applicationsApi.applyTo(internshipId, message)
    },

    async withdraw(id) {
      const { counts, filters } = await applicationsApi.deleteApplication(id)
      this.mine = this.mine.filter((a) => a.id !== id)
      this.counts = counts
      this.filters = filters
    },

    async fetchForInternship(internshipId, status) {
      const res = await applicationsApi.getApplicants(internshipId, status)
      this.forInternship = res.items
      this.forInternshipCounts = res.counts
      this.forInternshipFilters = res.filters
      return res
    },

    async setStatus(id, status, response) {
      return applicationsApi.setApplicationStatus(id, status, response)
    },
  },
})
