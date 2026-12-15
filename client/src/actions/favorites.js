import api from './api.js'

export const getFavorites = async () => (await api.get('/favorites')).data
export const addFavorite = async (internshipId) =>
  (await api.post(`/favorites/${internshipId}`)).data
export const removeFavorite = async (internshipId) =>
  (await api.delete(`/favorites/${internshipId}`)).data
