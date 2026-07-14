import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { FiUsers, FiUserCheck, FiGrid, FiLayers, FiTrendingUp, FiBookOpen, FiCalendar, FiBell } from 'react-icons/fi'
import { useAuth } from '../../hooks/useAuth'
import DashboardLayout from '../../layouts/DashboardLayout'
import Card from '../../components/Card'
import Alert from '../../components/Alert'
import Chart from '../../components/Chart'
import Loader from '../../components/Loader'
import { useApi } from '../../hooks/useApi'
import { useCountUp } from '../../hooks/useCountUp'
import * as studentService from '../../services/studentService'
import * as facultyService from '../../services/facultyService'
import * as departmentService from '../../services/departmentService'
import * as subjectService from '../../services/subjectService'
import * as attendanceService from '../../services/attendanceService'
import * as reportService from '../../services/reportService'
import * as notificationService from '../../services/notificationService'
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

// ─── Announcements Widget ─────────────────────────────────────────────────────
function AnnouncementsWidget() {
  const { data: notifications, loading, reload } = useApi(notificationService.listNotifications, [], { pollMs: LIVE_POLL_MS })
  const latest = (notifications || []).slice(0, 3)

  const handleMarkRead = async (id) => {
    try {
      await notificationService.markAsRead(id)
      reload()
    } catch { /* noop */ }
  }

  if (loading) return null
  if (latest.length === 0) return null

  return (
    <Card title="Announcements" icon={FiBell}>
      <div className="space-y-2">
        {latest.map(n => (
          <div
            key={n.id}
            className={`flex items-start gap-3 px-4 py-3 rounded-xl border transition-colors ${
              n.is_read ? 'border-border bg-transparent' : 'border-blue/20 bg-blue/5'
            }`}
          >
            <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${n.is_read ? 'bg-border' : 'bg-blue'}`} />
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-medium ${n.is_read ? 'text-ink-soft' : 'text-ink'}`}>{n.title}</p>
              {n.message && <p className="text-xs text-ink-soft mt-0.5 line-clamp-2">{n.message}</p>}
              <p className="text-[11px] text-ink-soft/60 mt-1">{new Date(n.created_at).toLocaleString()}</p>
            </div>
            {!n.is_read && (
              <button
                onClick={() => handleMarkRead(n.id)}
                className="text-xs text-blue hover:underline shrink-0"
              >
                Mark read
              </button>
            )}
          </div>
        ))}
      </div>
    </Card>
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

      <AnnouncementsWidget />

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
  const { data: sessions, loading: sesL } = useApi(attendanceService.listSessions, [], { pollMs: LIVE_POLL_MS })

  const assignedSubjects = faculty?.assigned_subjects_details || []
  const recentSessions = (sessions || []).slice(0, 5)

  return (
    <div className="space-y-6">
      <AnnouncementsWidget />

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
              <div key={s.id} className="flex items-center gap-3 px-4 py-3 rounded-xl border border-border">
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

      <AnnouncementsWidget />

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
      {role === 'admin'   && <AdminView />}
      {role === 'faculty' && <FacultyView />}
      {role === 'student' && <StudentView />}
    </DashboardLayout>
  )
}
