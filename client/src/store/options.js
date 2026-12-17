import { defineStore } from 'pinia'
import { getOptions } from '../actions/options.js'

export const useOptionsStore = defineStore('options', {
  state: () => ({
    formats: [],
    fields: [],
    cities: [],
    sorts: [],
    responseTemplates: { ACCEPTED: [], REJECTED: [] },
  }),

  actions: {
    async load() {
      Object.assign(this, await getOptions())
    },
  },
})
