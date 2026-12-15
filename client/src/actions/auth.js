import api from './api.js'

export const login = async (data) => (await api.post('/auth/login', data)).data
export const register = async (data) => (await api.post('/auth/register', data)).data
export const me = async () => (await api.get('/auth/me')).data
export const updateMe = async (data) => (await api.patch('/users/me', data)).data
