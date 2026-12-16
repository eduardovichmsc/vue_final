import { defineStore } from 'pinia'
import { getOptions } from '../actions/options.js'

let request = null

export const useOptionsStore = defineStore('options', {
  state: () => ({
    formats: [],
    fields: [],
    cities: [],
    sorts: [],
    statuses: [],
    responseTemplates: { ACCEPTED: [], REJECTED: [] },
    loaded: false,
  }),

  actions: {
    load() {
      if (this.loaded) return Promise.resolve()
      request ??= getOptions()
        .then((options) => {
          Object.assign(this, options, { loaded: true })
        })
        .finally(() => {
          request = null
        })
      return request
    },
  },
})
