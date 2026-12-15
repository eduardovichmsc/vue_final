import api from './api.js'

export const getOptions = async () => (await api.get('/options')).data
