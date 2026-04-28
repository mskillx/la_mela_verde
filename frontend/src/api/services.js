import api from './client'

export const getServices = () => api.get('/services/')
export const getAllServicesAdmin = () => api.get('/services/admin/all')
export const createService = (data) => api.post('/services/', data)
export const updateService = (id, data) => api.put(`/services/${id}`, data)
export const deleteService = (id) => api.delete(`/services/${id}`)
