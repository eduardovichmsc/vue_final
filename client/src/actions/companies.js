import api from './api.js'

export const getCompany = async (id) => (await api.get(`/companies/${id}`)).data
