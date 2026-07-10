import api, { normalizeList } from './api'

export const listNotifications = () => api.get('/notifications/').then(res => normalizeList(res.data))
export const markAsRead = (id) => api.put(`/notifications/${id}/read/`).then(res => res.data)
