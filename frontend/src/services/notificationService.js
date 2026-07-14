import api, { normalizeList } from './api'

export const listNotifications = () => api.get('/notifications/').then(res => normalizeList(res.data))
export const markAsRead = (id) => api.put(`/notifications/${id}/read/`).then(res => res.data)
// Admin creates a notification for a specific user (used in batch for org-wide announcements)
export const createNotification = (payload) => api.post('/notifications/', payload).then(res => res.data)
