import api from './api.js'

export const getInternships = async (params) => (await api.get('/internships', { params })).data
export const getInternship = async (id) => (await api.get(`/internships/${id}`)).data
export const getMyInternships = async () => (await api.get('/internships/mine')).data
export const createInternship = async (data) => (await api.post('/internships', data)).data
export const updateInternship = async (id, data) =>
  (await api.patch(`/internships/${id}`, data)).data
export const deleteInternship = async (id) => {
  await api.delete(`/internships/${id}`)
}
