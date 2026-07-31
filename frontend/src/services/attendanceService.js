import api, { normalizeList } from './api'

// Attendance Sessions — creating a session creates all of its records in
// the same call (see backend AttendanceSessionViewSet.create), there is no
// separate "create record" endpoint.
export const listSessions = (params) => api.get('/attendance/sessions/', { params }).then(res => normalizeList(res.data))
export const getSession = (id) => api.get(`/attendance/sessions/${id}/`).then(res => res.data)
export const createSession = (payload) => api.post('/attendance/sessions/', payload).then(res => res.data)
export const deleteSession = (id) => api.delete(`/attendance/sessions/${id}/`)

// Editing a single student's status/remarks on an already-created session
export const updateRecord = (id, payload) => api.put(`/attendance/records/${id}`, payload).then(res => res.data)

// Face templates are enrolled by an admin and matched in the faculty's browser.
// The original enrollment photo is never sent to, or stored by, the API.
export const enrollFaceProfile = (studentId, payload) => api.put(`/attendance/students/${studentId}/face-profile`, payload).then(res => res.data)
export const deleteFaceProfile = (studentId) => api.delete(`/attendance/students/${studentId}/face-profile`)
export const getFaceRoster = (params) => api.get('/attendance/face-roster', { params }).then(res => res.data)
export const analyzeFace = (payload) => api.post('/attendance/analyze-face', payload).then(res => res.data)

// Per-student attendance summary (admin, faculty, or the student themselves)
export const getStudentSummary = (studentId) => api.get(`/attendance/student/${studentId}`).then(res => res.data)

// Downloads the roster (roll number/name/status) for a single session.
export async function downloadSessionExcel(sessionId, subjectCode, sessionDate) {
  const res = await api.get(`/attendance/sessions/${sessionId}/export/excel`, { responseType: 'blob' })
  const url = window.URL.createObjectURL(new Blob([res.data]))
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', `attendance_${subjectCode}_${sessionDate}.xlsx`)
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.URL.revokeObjectURL(url)
}
