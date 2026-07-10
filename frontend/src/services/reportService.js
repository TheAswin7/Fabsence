import api from './api'

export const getAttendanceReport = (params) => api.get('/reports/attendance', { params }).then(res => res.data)
export const getMonthlyReport = (params) => api.get('/reports/monthly', { params }).then(res => res.data)
export const getTrend = (params) => api.get('/reports/trend', { params }).then(res => res.data)

// The chart endpoint returns a PNG, and needs the same Bearer-token auth as
// every other request — an <img src> can't send that header, so this fetches
// it as a blob (like downloadFile below) and hands back an object URL for
// the caller to use as an <img src> and revoke when done/refreshed.
export async function getTrendChartBlobUrl(params) {
  const res = await api.get('/reports/trend-chart.png', { params, responseType: 'blob' })
  return window.URL.createObjectURL(res.data)
}

async function downloadFile(path, params, filename) {
  const res = await api.get(path, { params, responseType: 'blob' })
  const url = window.URL.createObjectURL(new Blob([res.data]))
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.URL.revokeObjectURL(url)
}

export const downloadPdfReport = (params) => downloadFile('/reports/export/pdf', params, 'attendance_report.pdf')
export const downloadExcelReport = (params) => downloadFile('/reports/export/excel', params, 'attendance_report.xlsx')
