import api, { normalizeList } from './api'

export const listFaculty = () => api.get('/faculty/').then(res => normalizeList(res.data))
export const getFaculty = (id) => api.get(`/faculty/${id}/`).then(res => res.data)
export const createFaculty = (payload) => api.post('/faculty/', payload).then(res => res.data)
export const updateFaculty = (id, payload) => api.put(`/faculty/${id}/`, payload).then(res => res.data)
export const deleteFaculty = (id) => api.delete(`/faculty/${id}/`)

// Subject <-> Faculty assignment (admin only)
export const assignSubject = (facultyId, { subjectId, academicYear }) =>
  api.post(`/faculty/${facultyId}/subjects/`, { subject_id: subjectId, academic_year: academicYear }).then(res => res.data)
export const unassignSubject = (facultySubjectId) => api.delete(`/faculty-subjects/${facultySubjectId}/`)
