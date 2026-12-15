import api from './api.js'

export const getStats = async () => (await api.get('/stats')).data
