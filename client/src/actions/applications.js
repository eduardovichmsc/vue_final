import api from './api.js'

const statusParams = (status) => (status && status !== 'ALL' ? { params: { status } } : undefined)

export const applyTo = async (internshipId, message) =>
  (await api.post(`/internships/${internshipId}/applications`, { message })).data
export const getMyApplications = async (status) =>
  (await api.get('/applications/mine', statusParams(status))).data
export const getApplicants = async (internshipId, status) =>
  (await api.get(`/internships/${internshipId}/applications`, statusParams(status))).data
export const setApplicationStatus = async (id, status, response) =>
  (await api.patch(`/applications/${id}/status`, { status, response })).data
export const deleteApplication = async (id) => (await api.delete(`/applications/${id}`)).data
