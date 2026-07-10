import api, { normalizeList } from './api'

export const listRecipients = () => api.get('/messages/recipients/').then(res => normalizeList(res.data))
export const listMessages = () => api.get('/messages/').then(res => normalizeList(res.data))
export const sendMessage = (payload) => api.post('/messages/', payload).then(res => res.data)
export const markMessageRead = (id) => api.put(`/messages/${id}/read/`).then(res => res.data)
export const flagMessage = (id, reason) => api.post(`/messages/${id}/flag/`, { reason }).then(res => res.data)
