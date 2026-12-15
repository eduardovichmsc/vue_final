import { defineStore } from 'pinia'
import * as favoritesApi from '../actions/favorites.js'
import { useInternshipsStore } from './internships.js'

export const useFavoritesStore = defineStore('favorites', {
  state: () => ({
    items: [],
  }),

  actions: {
    async fetch() {
      this.items = await favoritesApi.getFavorites()
      return this.items
    },

    async toggle(internship) {
      const updated = internship.favorite
        ? await favoritesApi.removeFavorite(internship.id)
        : await favoritesApi.addFavorite(internship.id)
      this.items = updated.favorite
        ? [updated, ...this.items.filter((i) => i.id !== updated.id)]
        : this.items.filter((i) => i.id !== updated.id)
      useInternshipsStore().replace(updated)
      return updated
    },
  },
})
