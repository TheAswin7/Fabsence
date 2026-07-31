import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { FiUsers, FiUserCheck, FiGrid, FiLayers, FiTrendingUp, FiBookOpen, FiCalendar, FiSearch } from 'react-icons/fi'
import { useAuth } from '../../hooks/useAuth'
import DashboardLayout from '../../layouts/DashboardLayout'
import Card from '../../components/Card'
import Alert from '../../components/Alert'
import Chart from '../../components/Chart'
import Loader from '../../components/Loader'
import Modal from '../../components/Modal'
import Input from '../../components/Input'
import { useApi } from '../../hooks/useApi'
import toast from 'react-hot-toast'
import { useCountUp } from '../../hooks/useCountUp'
import * as studentService from '../../services/studentService'
import * as facultyService from '../../services/facultyService'
import * as departmentService from '../../services/departmentService'
import * as subjectService from '../../services/subjectService'
import * as attendanceService from '../../services/attendanceService'
import * as reportService from '../../services/reportService'
import { LOW_ATTENDANCE_THRESHOLD } from '../../utils/constants'

const LIVE_POLL_MS = 30000

const statGrid = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
}
const statItem = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
}

function LiveIndicator() {
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-success">
      <span className="relative flex w-2 h-2">
        <span className="animate-ping absolute inline-flex w-full h-full rounded-full bg-success/60" />
        <span className="relative inline-flex rounded-full w-2 h-2 bg-success" />
      </span>
      Live
    </span>
  )
}

function Stat({ label, value, suffix = '', icon: Icon, loading, error, color = 'blue' }) {
  const colorMap = {
    blue: 'bg-blue/10 text-blue',
    success: 'bg-success/10 text-success',
    warning: 'bg-warning/10 text-warning',
    danger: 'bg-danger/10 text-danger',
  }
  const isNumeric = typeof value === 'number' && Number.isFinite(value)
  const animated = useCountUp(isNumeric ? value : null)

  return (
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-ink-soft mb-1">{label}</p>
        <p className="text-2xl font-heading font-semibold text-ink tabular-nums">
          {loading ? '—' : error || value === null || value === undefined ? 'N/A' : isNumeric ? `${animated}${suffix}` : value}
        </p>
      </div>
      <div className={`w-10 h-10 rounded-full ${colorMap[color]} flex items-center justify-center`}>
        <Icon size={20} />
      </div>
    </div>
  )
}

function AdminView() {
  const { data: students, loading: sL, error: sE } = useApi(studentService.listStudents, [], { pollMs: LIVE_POLL_MS })
  const { data: faculty, loading: fL, error: fE } = useApi(facultyService.listFaculty, [], { pollMs: LIVE_POLL_MS })
  const { data: departments, loading: dL, error: dE } = useApi(departmentService.listDepartments)
  const { data: subjects, loading: subL, error: subE } = useApi(subjectService.listSubjects)
  const { data: trend, loading: trendLoading } = useApi(reportService.getTrend, [], { pollMs: LIVE_POLL_MS })

  return (
    <div className="space-y-6">
      <motion.div
        variants={statGrid}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <motion.div variants={statItem}>
          <Card><Stat label="Total Students" value={students?.length ?? 0} icon={FiUsers} loading={sL} error={sE} color="blue" /></Card>
        </motion.div>
        <motion.div variants={statItem}>
          <Card><Stat label="Total Faculty" value={faculty?.length ?? 0} icon={FiUserCheck} loading={fL} error={fE} color="success" /></Card>
        </motion.div>
        <motion.div variants={statItem}>
          <Card><Stat label="Departments" value={departments?.length ?? 0} icon={FiGrid} loading={dL} error={dE} color="warning" /></Card>
        </motion.div>
        <motion.div variants={statItem}>
          <Card><Stat label="Subjects" value={subjects?.length ?? 0} icon={FiLayers} loading={subL} error={subE} color="danger" /></Card>
        </motion.div>
      </motion.div>

      <Card title="Attendance Trend" className="mt-2">
        <div className="flex items-center justify-between text-xs text-ink-soft mb-4">
          <span className="flex items-center gap-2"><FiTrendingUp size={14} />Org-wide attendance % over the last 6 months</span>
          <LiveIndicator />
        </div>
        {trendLoading ? (
          <div className="flex justify-center py-12"><Loader /></div>
        ) : (
          <Chart data={(trend?.labels || []).map((month, i) => ({ month, attendance: trend.series[i] }))} dataKey="attendance" xKey="month" height={240} />
        )}
      </Card>

      {students && students.length > 0 && (
        <Card title="Recent Students">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-ink-soft border-b border-border">
                  <th className="py-2 font-medium">Name</th>
                  <th className="py-2 font-medium">Roll No</th>
                  <th className="py-2 font-medium">Department</th>
                  <th className="py-2 font-medium">Semester</th>
                </tr>
              </thead>
              <tbody>
                {students.slice(0, 5).map((s) => (
                  <tr key={s.id} className="border-b border-border last:border-0">
                    <td className="py-3 text-ink font-medium">{s.user_details?.name}</td>
                    <td className="py-3 text-ink-soft">{s.roll_number}</td>
                    <td className="py-3 text-ink-soft">{s.department_details?.name}</td>
                    <td className="py-3 text-ink-soft">{s.semester}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}

function FacultyView() {
  const { user } = useAuth()
  const { data: faculty, loading: fL } = useApi(
    () => user?.faculty_profile_id ? facultyService.getFaculty(user.faculty_profile_id) : Promise.resolve(null),
    [user?.faculty_profile_id]
  )
  const { data: sessions, loading: sesL, reload: reloadSessions } = useApi(attendanceService.listSessions, [], { pollMs: LIVE_POLL_MS })

  const [selectedSessionDetails, setSelectedSessionDetails] = useState(null)
  const [modalStatusFilter, setModalStatusFilter] = useState('ALL')
  const [modalSearchQuery, setModalSearchQuery] = useState('')

  const handleStatusChange = async (recordId, newStatus) => {
    try {
      await attendanceService.updateRecord(recordId, { status: newStatus })
      
      setSelectedSessionDetails(prev => {
        if (!prev) return prev
        const updatedRecords = prev.records.map(r => {
          if (r.id === recordId) {
            return { ...r, status: newStatus }
          }
          return r
        })
        return { ...prev, records: updatedRecords }
      })

      reloadSessions()
      toast.success('Attendance updated successfully!')
    } catch (err) {
      toast.error('Failed to update attendance record.')
    }
  }

  const handleCloseModal = () => {
    setSelectedSessionDetails(null)
    setModalStatusFilter('ALL')
    setModalSearchQuery('')
  }

  const assignedSubjects = faculty?.assigned_subjects_details || []
  const recentSessions = (sessions || []).slice(0, 5)

  const filteredRecords = useMemo(() => {
    if (!selectedSessionDetails?.records) return []
    return selectedSessionDetails.records
      .filter(r => {
        if (modalStatusFilter === 'PRESENT') return r.status === 'PRESENT'
        if (modalStatusFilter === 'ABSENT') return r.status === 'ABSENT'
        return true
      })
      .filter(r => {
        if (!modalSearchQuery) return true
        const query = modalSearchQuery.toLowerCase()
        return (
          r.student_details?.roll_number?.toLowerCase().includes(query) ||
          r.student_details?.user_details?.name?.toLowerCase().includes(query)
        )
      })
      .sort((a, b) => {
        const rollA = a.student_details?.roll_number || ''
        const rollB = b.student_details?.roll_number || ''
        return rollA.localeCompare(rollB, undefined, { numeric: true, sensitivity: 'base' })
      })
  }, [selectedSessionDetails, modalStatusFilter, modalSearchQuery])

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
      <Card title="My Subjects">
        {fL ? (
          <div className="flex justify-center py-8"><Loader /></div>
        ) : assignedSubjects.length === 0 ? (
          <Alert variant="info">No subjects assigned to you yet — ask your admin to assign one.</Alert>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {assignedSubjects.map(a => (
              <div key={a.id} className="flex items-center gap-3 px-4 py-3 rounded-xl border border-border">
                <div className="w-9 h-9 rounded-lg bg-blue/10 text-blue flex items-center justify-center shrink-0">
                  <FiBookOpen size={16} />
                </div>
                <div>
                  <p className="text-sm font-medium text-ink">{a.subject_details?.name}</p>
                  <p className="text-xs text-ink-soft">{a.subject_details?.code} · {a.academic_year}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card title="Recent Attendance Sessions">
        <div className="flex justify-end mb-2"><LiveIndicator /></div>
        {sesL ? (
          <div className="flex justify-center py-8"><Loader /></div>
        ) : recentSessions.length === 0 ? (
          <Alert variant="info">You haven't marked any attendance sessions yet.</Alert>
        ) : (
          <div className="space-y-3">
            {recentSessions.map(s => (
              <div
                key={s.id}
                onClick={() => setSelectedSessionDetails(s)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl border border-border cursor-pointer hover:bg-cream-soft/50 hover:border-success/30 transition-all"
              >
                <div className="w-9 h-9 rounded-lg bg-success/10 text-success flex items-center justify-center shrink-0">
                  <FiCalendar size={16} />
                </div>
                <div>
                  <p className="text-sm font-medium text-ink">{s.subject_details?.name} — Session {s.session_number}</p>
                  <p className="text-xs text-ink-soft">{s.session_date} · Sem {s.semester} ({s.section})</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal
        open={!!selectedSessionDetails}
        onClose={handleCloseModal}
        title={`${selectedSessionDetails?.subject_details?.name || ''} — Session ${selectedSessionDetails?.session_number || ''}`}
      >
        {selectedSessionDetails && (
          <div className="space-y-4">
            <div className="text-sm text-ink-soft space-y-1">
              <p><strong>Date:</strong> {selectedSessionDetails.session_date}</p>
              <p><strong>Class:</strong> Semester {selectedSessionDetails.semester} (Section {selectedSessionDetails.section})</p>
              <p>
                <strong>Stats:</strong>{' '}
                <span className="text-success font-medium">
                  {selectedSessionDetails.records?.filter(r => r.status === 'PRESENT').length} Present
                </span>
                {' · '}
                <span className="text-danger font-medium">
                  {selectedSessionDetails.records?.filter(r => r.status === 'ABSENT').length} Absent
                </span>
              </p>
            </div>

            <div className="border-t border-border pt-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-sm font-semibold">Student Attendance List</p>
                <div className="flex gap-1.5 bg-cream-soft/50 p-1 rounded-lg">
                  <button
                    onClick={() => setModalStatusFilter('ALL')}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                      modalStatusFilter === 'ALL'
                        ? 'bg-blue text-white shadow-sm'
                        : 'text-ink-soft hover:bg-cream-soft'
                    }`}
                  >
                    All ({selectedSessionDetails.records?.length || 0})
                  </button>
                  <button
                    onClick={() => setModalStatusFilter('PRESENT')}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                      modalStatusFilter === 'PRESENT'
                        ? 'bg-success text-white shadow-sm'
                        : 'text-ink-soft hover:bg-cream-soft'
                    }`}
                  >
                    Present ({selectedSessionDetails.records?.filter(r => r.status === 'PRESENT').length || 0})
                  </button>
                  <button
                    onClick={() => setModalStatusFilter('ABSENT')}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                      modalStatusFilter === 'ABSENT'
                        ? 'bg-danger text-white shadow-sm'
                        : 'text-ink-soft hover:bg-cream-soft'
                    }`}
                  >
                    Absent ({selectedSessionDetails.records?.filter(r => r.status === 'ABSENT').length || 0})
                  </button>
                </div>
              </div>

              <Input
                icon={FiSearch}
                placeholder="Search students in this session..."
                value={modalSearchQuery}
                onChange={(e) => setModalSearchQuery(e.target.value)}
              />

              <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                {filteredRecords.map((r) => (
                  <div key={r.id} className="flex items-center justify-between p-2.5 rounded-lg border border-border bg-cream-soft/20 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-ink-soft">{r.student_details?.roll_number}</span>
                      <span className="font-medium text-ink">{r.student_details?.user_details?.name}</span>
                    </div>
                    <select
                      value={r.status}
                      onChange={(e) => handleStatusChange(r.id, e.target.value)}
                      className={`px-2 py-1 rounded-lg text-xs font-semibold border border-transparent transition-all cursor-pointer focus:outline-none focus:ring-1 focus:ring-blue ${
                        r.status === 'PRESENT'
                          ? 'bg-success/15 text-success border-success/30'
                          : r.status === 'ABSENT'
                          ? 'bg-danger/15 text-danger border-danger/30'
                          : r.status === 'LATE'
                          ? 'bg-warning/15 text-warning border-warning/30'
                          : 'bg-blue/15 text-blue border-blue/30'
                      }`}
                    >
                      <option value="PRESENT" className="bg-white text-success font-medium">PRESENT</option>
                      <option value="ABSENT" className="bg-white text-danger font-medium">ABSENT</option>
                      <option value="LATE" className="bg-white text-warning font-medium">LATE</option>
                      <option value="EXCUSED" className="bg-white text-blue font-medium">EXCUSED</option>
                    </select>
                  </div>
                ))}
                {filteredRecords.length === 0 && (
                  <p className="text-xs text-ink-soft italic text-center py-4">No student records match filters.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

function StudentView() {
  const { user } = useAuth()
  const { data: summary, loading } = useApi(
    () => user?.student_profile_id ? attendanceService.getStudentSummary(user.student_profile_id) : Promise.resolve([]),
    [user?.student_profile_id],
    { pollMs: LIVE_POLL_MS }
  )

  const rows = summary || []
  const overall = useMemo(() => {
    const total = rows.reduce((sum, r) => sum + r.total, 0)
    const present = rows.reduce((sum, r) => sum + r.present, 0)
    return total > 0 ? Math.round((present / total) * 1000) / 10 : null
  }, [rows])

  if (loading) return <div className="flex justify-center py-16"><Loader /></div>

  return (
    <div className="space-y-6">
      {overall !== null && overall < LOW_ATTENDANCE_THRESHOLD && (
        <Alert variant="warning">
          Your overall attendance is {overall}%, below the {LOW_ATTENDANCE_THRESHOLD}% requirement.
        </Alert>
      )}

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
        <Card>
          <div className="flex items-center justify-between mb-1">
            <span />
            <LiveIndicator />
          </div>
          <Stat
            label="Overall Attendance"
            value={overall}
            suffix="%"
            icon={FiTrendingUp}
            color={overall !== null && overall < LOW_ATTENDANCE_THRESHOLD ? 'danger' : 'success'}
          />
        </Card>
      </motion.div>

      <Card title="By Subject">
        {rows.length === 0 ? (
          <Alert variant="info">No attendance has been recorded for you yet.</Alert>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-ink-soft border-b border-border">
                  <th className="py-2 font-medium">Subject</th>
                  <th className="py-2 font-medium text-center">Total</th>
                  <th className="py-2 font-medium text-center">Present</th>
                  <th className="py-2 font-medium text-center">Absent</th>
                  <th className="py-2 font-medium text-right">%</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => {
                  const pct = r.total > 0 ? Math.round((r.present / r.total) * 1000) / 10 : 0
                  return (
                    <tr key={i} className="border-b border-border last:border-0">
                      <td className="py-3 text-ink font-medium">{r.attendance_session__subject__name}</td>
                      <td className="py-3 text-center text-ink-soft">{r.total}</td>
                      <td className="py-3 text-center text-success">{r.present}</td>
                      <td className="py-3 text-center text-danger">{r.absent}</td>
                      <td className={`py-3 text-right font-semibold ${pct < LOW_ATTENDANCE_THRESHOLD ? 'text-danger' : 'text-success'}`}>{pct}%</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const role = user?.role?.toLowerCase()
  const titles = { admin: 'Admin Dashboard', faculty: 'Faculty Dashboard', student: 'My Dashboard' }

  return (
    <DashboardLayout title={titles[role] || 'Dashboard'}>
      {role === 'admin' && <AdminView />}
      {role === 'faculty' && <FacultyView />}
      {role === 'student' && <StudentView />}
    </DashboardLayout>
  )
}
