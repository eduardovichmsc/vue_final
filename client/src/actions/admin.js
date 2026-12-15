import api from './api.js'

export const getUsers = async (params) => (await api.get('/admin/users', { params })).data
export const deleteUser = async (id) => {
  await api.delete(`/admin/users/${id}`)
}
