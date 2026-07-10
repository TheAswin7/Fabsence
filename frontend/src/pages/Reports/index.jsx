import { useEffect, useRef, useState } from 'react'
import DashboardLayout from '../../layouts/DashboardLayout'
import Card from '../../components/Card'
import Alert from '../../components/Alert'
import Button from '../../components/Button'
import Select from '../../components/Select'
import Input from '../../components/Input'
import Table from '../../components/Table'
import { useApi } from '../../hooks/useApi'
import * as reportService from '../../services/reportService'
import * as courseService from '../../services/courseService'
import * as subjectService from '../../services/subjectService'
import toast from 'react-hot-toast'
import { FiDownload, FiSearch, FiRefreshCw } from 'react-icons/fi'

const CHART_POLL_MS = 30000

function toParams(filters) {
  const params = {}
  if (filters.courseId) params.courseId = filters.courseId
  if (filters.semester) params.semester = filters.semester
  if (filters.subjectId) params.subjectId = filters.subjectId
  if (filters.from) params.from = filters.from
  if (filters.to) params.to = filters.to
  return params
}

export default function Reports() {
  const { data: courses } = useApi(courseService.listCourses)
  const { data: subjects } = useApi(subjectService.listSubjects)

  const [filters, setFilters] = useState({ courseId: '', semester: '', subjectId: '', from: '', to: '' })
  const [rows, setRows] = useState(null)
  const [loading, setLoading] = useState(false)
  const [downloading, setDownloading] = useState('')

  const [chartUrl, setChartUrl] = useState(null)
  const [chartLoading, setChartLoading] = useState(true)
  const filtersRef = useRef(filters)
  filtersRef.current = filters

  const loadChart = async () => {
    setChartLoading(true)
    try {
      const url = await reportService.getTrendChartBlobUrl(toParams(filtersRef.current))
      setChartUrl((prev) => {
        if (prev) window.URL.revokeObjectURL(prev)
        return url
      })
    } catch {
      // Chart is a nice-to-have on this page — a failure here shouldn't block the table/exports.
    } finally {
      setChartLoading(false)
    }
  }

  useEffect(() => {
    loadChart()
    const interval = setInterval(loadChart, CHART_POLL_MS)
    return () => {
      clearInterval(interval)
      setChartUrl((prev) => {
        if (prev) window.URL.revokeObjectURL(prev)
        return prev
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleGenerate = async () => {
    setLoading(true)
    try {
      const data = await reportService.getAttendanceReport(toParams(filters))
      setRows(data)
      if (data.length === 0) toast('No attendance records match these filters.', { icon: 'ℹ️' })
    } catch {
      toast.error('Failed to generate report.')
    } finally {
      setLoading(false)
    }
    loadChart()
  }

  const handleDownload = async (format) => {
    setDownloading(format)
    try {
      if (format === 'pdf') await reportService.downloadPdfReport(toParams(filters))
      else await reportService.downloadExcelReport(toParams(filters))
    } catch {
      toast.error(`Failed to download ${format.toUpperCase()} report.`)
    } finally {
      setDownloading('')
    }
  }

  return (
    <DashboardLayout title="Reports & Analytics">
      <div className="space-y-6">
        <Card title="Attendance Report Generator">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Select label="Course" value={filters.courseId} onChange={e => setFilters(f => ({ ...f, courseId: e.target.value }))}>
              <option value="">All Courses</option>
              {courses?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
            <Select label="Subject" value={filters.subjectId} onChange={e => setFilters(f => ({ ...f, subjectId: e.target.value }))}>
              <option value="">All Subjects</option>
              {subjects?.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </Select>
            <Select label="Semester" value={filters.semester} onChange={e => setFilters(f => ({ ...f, semester: e.target.value }))}>
              <option value="">All Semesters</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => <option key={sem} value={sem}>Semester {sem}</option>)}
            </Select>
            <div className="grid grid-cols-2 gap-2">
              <Input label="From" type="date" value={filters.from} onChange={e => setFilters(f => ({ ...f, from: e.target.value }))} />
              <Input label="To" type="date" value={filters.to} onChange={e => setFilters(f => ({ ...f, to: e.target.value }))} />
            </div>
          </div>

          <div className="flex flex-wrap gap-3 mt-5 pt-5 border-t border-border">
            <Button onClick={handleGenerate} disabled={loading}>
              <FiSearch size={16} /> {loading ? 'Generating...' : 'Generate Report'}
            </Button>
            <Button variant="secondary" onClick={() => handleDownload('pdf')} disabled={downloading === 'pdf'}>
              <FiDownload size={16} /> {downloading === 'pdf' ? 'Downloading...' : 'Download PDF'}
            </Button>
            <Button variant="secondary" onClick={() => handleDownload('excel')} disabled={downloading === 'excel'}>
              <FiDownload size={16} /> {downloading === 'excel' ? 'Downloading...' : 'Download Excel'}
            </Button>
          </div>
        </Card>

        <Card
          title="Attendance Trend"
          action={
            <button
              onClick={loadChart}
              disabled={chartLoading}
              className="text-ink-soft hover:text-ink disabled:opacity-50"
              title="Refresh chart"
            >
              <FiRefreshCw size={16} className={chartLoading ? 'animate-spin' : ''} />
            </button>
          }
        >
          <p className="text-xs text-ink-soft mb-4">
            Server-rendered with matplotlib, refreshes automatically every 30 seconds.
          </p>
          <div className="flex justify-center min-h-[220px] items-center">
            {chartUrl ? (
              <img src={chartUrl} alt="Attendance trend chart" className="max-w-full rounded-lg" />
            ) : (
              <span className="text-sm text-ink-soft">{chartLoading ? 'Loading chart…' : 'Chart unavailable'}</span>
            )}
          </div>
        </Card>

        {rows !== null && (
          <Card title="Results">
            <Table empty={rows.length === 0} emptyMessage="No attendance records match these filters.">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-ink-soft border-b border-border">
                    <th className="py-3 font-medium">Roll No</th>
                    <th className="py-3 font-medium">Name</th>
                    <th className="py-3 font-medium text-center">Total</th>
                    <th className="py-3 font-medium text-center">Present</th>
                    <th className="py-3 font-medium text-center">Absent</th>
                    <th className="py-3 font-medium text-center">Late</th>
                    <th className="py-3 font-medium text-right">%</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(r => (
                    <tr key={r.studentId} className="border-b border-border last:border-0 hover:bg-cream-soft/50">
                      <td className="py-3 text-ink font-mono">{r.rollNumber}</td>
                      <td className="py-3 text-ink font-medium">{r.name}</td>
                      <td className="py-3 text-center text-ink-soft">{r.totalSessions}</td>
                      <td className="py-3 text-center text-success">{r.presentCount}</td>
                      <td className="py-3 text-center text-danger">{r.absentCount}</td>
                      <td className="py-3 text-center text-warning">{r.lateCount}</td>
                      <td className={`py-3 text-right font-semibold ${r.percentage < 75 ? 'text-danger' : 'text-success'}`}>
                        {r.percentage}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Table>
          </Card>
        )}

        {rows === null && (
          <Alert variant="info">
            Choose filters above and click Generate Report to see a per-student attendance breakdown, or download it directly as PDF/Excel.
          </Alert>
        )}
      </div>
    </DashboardLayout>
  )
}
