import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import DashboardLayout from '../../layouts/DashboardLayout'
import Card from '../../components/Card'
import Button from '../../components/Button'
import Select from '../../components/Select'
import Input from '../../components/Input'
import Modal from '../../components/Modal'
import Table from '../../components/Table'
import Loader from '../../components/Loader'
import { useApi } from '../../hooks/useApi'
import * as attendanceService from '../../services/attendanceService'
import * as facultyService from '../../services/facultyService'
import * as studentService from '../../services/studentService'
import * as subjectService from '../../services/subjectService'
import toast from 'react-hot-toast'
import {
  FiCalendar, FiPlus, FiClipboard, FiCheck, FiX, FiDownload,
  FiUserCheck, FiUserX, FiEye, FiChevronLeft, FiEdit2, FiSave,
  FiList, FiBook,
} from 'react-icons/fi'

// ─── Main page ────────────────────────────────────────────────────────────────
export default function Attendance() {
  const { user } = useAuth()
  const role = user?.role?.toLowerCase()
  return (
    <DashboardLayout title="Attendance Management">
      {role === 'faculty' && <FacultyAttendance />}
      {(role === 'student' || role === 'admin') && <SessionHistory role={role} />}
    </DashboardLayout>
  )
}

// ─── Faculty workflow ─────────────────────────────────────────────────────────
function FacultyAttendance() {
  const { user } = useAuth()
  const { data: myFaculty, loading: loadingFaculty } = useApi(
    user?.faculty_profile_id
      ? () => facultyService.getFaculty(user.faculty_profile_id)
      : () => Promise.resolve(null),
    [user?.faculty_profile_id]
  )

  // Flatten to subject objects, each with nested course_details → department_details
  const subjects = useMemo(
    () => myFaculty?.assigned_subjects_details?.map(fs => fs.subject_details).filter(Boolean) || [],
    [myFaculty]
  )

  // step: 'select' | 'history' | 'new-form' | 'marking' | 'summary'
  const [step, setStep] = useState('select')
  const [selection, setSelection] = useState(null)   // { subjectId, subjectObj, courseId, courseObj, section }
  const [sessionConfig, setSessionConfig] = useState(null)  // { sessionNum, date }
  const [completedSession, setCompletedSession] = useState(null)
  const [saving, setSaving] = useState(false)

  // Sessions list for selected class
  const [sessions, setSessions] = useState([])
  const [loadingSessions, setLoadingSessions] = useState(false)

  // Session detail modal
  const [viewingSession, setViewingSession] = useState(null)

  const fetchSessions = async (sel) => {
    if (!sel) return
    setLoadingSessions(true)
    try {
      const data = await attendanceService.listSessions({ subject: sel.subjectId, section: sel.section })
      setSessions(data || [])
    } catch {
      toast.error('Could not load session history.')
    } finally {
      setLoadingSessions(false)
    }
  }

  const handleClassSelect = async (sel) => {
    setSelection(sel)
    setStep('history')
    await fetchSessions(sel)
  }

  const handleSubmitAttendance = async (studentsToMark) => {
    setSaving(true)
    try {
      const session = await attendanceService.createSession({
        subjectId: selection.subjectId,
        courseId: selection.courseId,
        semester: selection.subjectObj?.semester,
        section: selection.section,
        sessionDate: sessionConfig.date,
        sessionNumber: sessionConfig.sessionNum,
        records: studentsToMark.map(s => ({ studentId: s.studentId, status: s.status })),
      })
      setCompletedSession({
        id: session.id,
        subjectCode: selection.subjectObj?.code,
        date: sessionConfig.date,
        students: studentsToMark,
      })
      setStep('summary')
      fetchSessions(selection)   // refresh history in background
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit attendance.')
    } finally {
      setSaving(false)
    }
  }

  if (loadingFaculty) return <div className="flex justify-center py-16"><Loader /></div>

  if (!loadingFaculty && subjects.length === 0) {
    return (
      <Card title="No Subjects Assigned" icon={FiBook}>
        <p className="text-sm text-ink-soft">
          No subjects have been assigned to you yet. Ask your admin to assign subjects from the Faculty page.
        </p>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {step === 'select' && (
        <ClassSelector subjects={subjects} onSelect={handleClassSelect} />
      )}

      {step === 'history' && selection && (
        <>
          <SessionHistoryPanel
            selection={selection}
            sessions={sessions}
            loading={loadingSessions}
            onNewSession={() => setStep('new-form')}
            onViewSession={s => setViewingSession(s)}
            onBack={() => { setStep('select'); setSelection(null); setSessions([]) }}
          />
          <SessionDetailModal
            session={viewingSession}
            open={!!viewingSession}
            onClose={() => setViewingSession(null)}
            onUpdate={() => fetchSessions(selection)}
          />
        </>
      )}

      {step === 'new-form' && selection && (
        <NewSessionForm
          selection={selection}
          sessions={sessions}
          onStart={config => { setSessionConfig(config); setStep('marking') }}
          onBack={() => setStep('history')}
        />
      )}

      {step === 'marking' && selection && sessionConfig && (
        <MarkAttendance
          selection={selection}
          sessionConfig={sessionConfig}
          onSubmit={handleSubmitAttendance}
          onBack={() => setStep('new-form')}
          saving={saving}
        />
      )}

      {step === 'summary' && completedSession && (
        <AttendanceSummary
          session={completedSession}
          onViewHistory={() => { setStep('history'); setCompletedSession(null) }}
          onMarkAnother={() => { setStep('new-form'); setCompletedSession(null) }}
        />
      )}
    </div>
  )
}

// ─── ClassSelector ────────────────────────────────────────────────────────────
function ClassSelector({ subjects, onSelect }) {
  const [deptId, setDeptId] = useState('')
  const [courseId, setCourseId] = useState('')
  const [subjectId, setSubjectId] = useState('')
  const [section, setSection] = useState('A')

  // Unique departments from faculty's assigned subjects
  const departments = useMemo(() => {
    const map = new Map()
    subjects.forEach(s => {
      const dept = s.course_details?.department_details
      if (dept) map.set(dept.id, dept)
    })
    return [...map.values()]
  }, [subjects])

  // Courses filtered by selected dept
  const courses = useMemo(() => {
    if (!deptId) return []
    const map = new Map()
    subjects.forEach(s => {
      if (s.course_details?.department_details?.id === deptId) {
        map.set(s.course_details.id, s.course_details)
      }
    })
    return [...map.values()]
  }, [subjects, deptId])

  // Subjects filtered by selected course (from assigned subjects)
  const filteredSubjects = useMemo(() => {
    if (!courseId) return []
    return subjects.filter(s => s.course_details?.id === courseId)
  }, [subjects, courseId])

  // Reset cascades
  useEffect(() => { setCourseId(''); setSubjectId('') }, [deptId])
  useEffect(() => { setSubjectId('') }, [courseId])

  const selectedSubject = filteredSubjects.find(s => s?.id === subjectId)
  const selectedCourse = courses.find(c => c.id === courseId)

  const handleGo = () => {
    if (!subjectId) { toast.error('Please select a subject'); return }
    onSelect({
      subjectId,
      subjectObj: selectedSubject,
      courseId,
      courseObj: selectedCourse,
      section,
    })
  }

  return (
    <Card title="Select Class" icon={FiBook}>
      <div className="space-y-4 max-w-xl">
        <p className="text-sm text-ink-soft">
          Choose the class you want to manage attendance for. Only your assigned subjects are shown.
        </p>

        <Select label="Department" value={deptId} onChange={e => setDeptId(e.target.value)}>
          <option value="">Select Department…</option>
          {departments.map(d => <option key={d.id} value={d.id}>{d.name} ({d.code})</option>)}
        </Select>

        {deptId && (
          <Select label="Course" value={courseId} onChange={e => setCourseId(e.target.value)}>
            <option value="">Select Course…</option>
            {courses.map(c => <option key={c.id} value={c.id}>{c.name} ({c.code})</option>)}
          </Select>
        )}

        {courseId && (
          <>
            <Select label="Subject" value={subjectId} onChange={e => setSubjectId(e.target.value)}>
              <option value="">Select Subject…</option>
              {filteredSubjects.map(s => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.code}) — Sem {s.semester}
                </option>
              ))}
            </Select>
            <Select label="Section" value={section} onChange={e => setSection(e.target.value)}>
              {['A', 'B', 'C', 'D'].map(sec => (
                <option key={sec} value={sec}>Section {sec}</option>
              ))}
            </Select>
          </>
        )}

        {selectedSubject && (
          <div className="rounded-xl bg-blue/5 border border-blue/20 p-3.5 space-y-1">
            <p className="text-sm font-medium text-blue">{selectedSubject.name} ({selectedSubject.code})</p>
            <p className="text-xs text-ink-soft">
              {selectedCourse?.name} · Semester {selectedSubject.semester} · Section {section}
            </p>
          </div>
        )}

        <Button onClick={handleGo} disabled={!subjectId} className="w-full">
          View Session History →
        </Button>
      </div>
    </Card>
  )
}

// ─── SessionHistoryPanel ─────────────────────────────────────────────────────
function SessionHistoryPanel({ selection, sessions, loading, onNewSession, onViewSession, onBack }) {
  return (
    <div className="space-y-4">
      {/* Class header */}
      <div className="bg-surface border border-border rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs text-ink-soft mb-0.5">Currently viewing</p>
          <p className="font-heading font-semibold text-ink text-base">
            {selection.subjectObj?.name}
            <span className="text-ink-soft font-mono text-sm ml-2">({selection.subjectObj?.code})</span>
          </p>
          <p className="text-sm text-ink-soft mt-0.5">
            {selection.courseObj?.name} · Semester {selection.subjectObj?.semester} · Section {selection.section}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="secondary" onClick={onBack}>
            <FiChevronLeft size={15} /> Change Class
          </Button>
          <Button onClick={onNewSession}>
            <FiPlus size={15} /> New Session
          </Button>
        </div>
      </div>

      {/* History table */}
      <Card title={`Session History (${sessions.length})`} icon={FiClipboard}>
        <Table
          loading={loading}
          empty={sessions.length === 0}
          emptyMessage="No sessions recorded for this class yet. Click '+ New Session' to get started."
        >
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-ink-soft border-b border-border">
                <th className="py-3 font-medium">Date</th>
                <th className="py-3 font-medium">Session #</th>
                <th className="py-3 font-medium text-center">Present</th>
                <th className="py-3 font-medium text-center">Absent</th>
                <th className="py-3 font-medium text-center">Total</th>
                <th className="py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map(s => {
                const present = (s.records || []).filter(r => r.status === 'PRESENT').length
                const absent  = (s.records || []).filter(r => r.status === 'ABSENT').length
                const total   = (s.records || []).length
                const pct     = total > 0 ? Math.round((present / total) * 100) : null
                return (
                  <tr
                    key={s.id}
                    className="border-b border-border last:border-0 hover:bg-cream-soft/50 transition-colors"
                  >
                    <td className="py-3 text-ink font-medium">{s.session_date}</td>
                    <td className="py-3 text-ink-soft">#{s.session_number}</td>
                    <td className="py-3 text-center">
                      <span className="text-success font-semibold">{present}</span>
                    </td>
                    <td className="py-3 text-center">
                      <span className="text-danger font-semibold">{absent}</span>
                    </td>
                    <td className="py-3 text-center text-ink-soft">{total}</td>
                    <td className="py-3">
                      <div className="flex items-center justify-end gap-3 text-ink-soft">
                        {pct !== null && (
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                            pct >= 75 ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'
                          }`}>{pct}%</span>
                        )}
                        <button
                          onClick={() => onViewSession(s)}
                          className="hover:text-blue transition-colors"
                          title="View / Edit"
                          aria-label="View session"
                        >
                          <FiEye size={16} />
                        </button>
                        <button
                          onClick={() => attendanceService.downloadSessionExcel(s.id, s.subject_details?.code, s.session_date)}
                          className="hover:text-ink transition-colors"
                          title="Download Excel"
                          aria-label="Download Excel"
                        >
                          <FiDownload size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </Table>
      </Card>
    </div>
  )
}

// ─── NewSessionForm ───────────────────────────────────────────────────────────
function NewSessionForm({ selection, sessions, onStart, onBack }) {
  // Default session number = last + 1
  const nextNum = sessions.length > 0
    ? Math.max(...sessions.map(s => s.session_number || 0)) + 1
    : 1
  const [sessionNum, setSessionNum] = useState(nextNum)
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])

  return (
    <Card
      title="New Attendance Session"
      icon={FiCalendar}
      action={
        <Button variant="secondary" onClick={onBack}>
          <FiChevronLeft size={15} /> Back to History
        </Button>
      }
    >
      <div className="space-y-4 max-w-xl">
        <div className="rounded-xl bg-blue/5 border border-blue/20 p-3.5">
          <p className="text-sm font-medium text-ink">{selection.subjectObj?.name}</p>
          <p className="text-xs text-ink-soft mt-0.5">
            {selection.courseObj?.name} · Sem {selection.subjectObj?.semester} · Section {selection.section}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Session Number"
            type="number"
            min={1}
            value={sessionNum}
            onChange={e => setSessionNum(e.target.value)}
          />
          <Input
            label="Date"
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
          />
        </div>
        <Button
          className="w-full"
          onClick={() => onStart({ sessionNum: parseInt(sessionNum, 10), date })}
        >
          <FiPlus size={15} /> Load Students & Start Marking
        </Button>
      </div>
    </Card>
  )
}

// ─── MarkAttendance ───────────────────────────────────────────────────────────
function MarkAttendance({ selection, sessionConfig, onSubmit, onBack, saving }) {
  const [students, setStudents] = useState(null)
  const [loadingStudents, setLoadingStudents] = useState(true)

  useEffect(() => {
    let cancelled = false
    setLoadingStudents(true)
    studentService
      .listStudentsByClass({
        course: selection.courseId,
        semester: selection.subjectObj?.semester,
        section: selection.section,
      })
      .then(data => {
        if (cancelled) return
        setStudents(
          data.map(s => ({
            studentId: s.id,
            roll_number: s.roll_number,
            name: s.user_details?.name || 'Unknown',
            status: 'PRESENT',
          }))
        )
      })
      .catch(() => toast.error('Could not load students for this class.'))
      .finally(() => { if (!cancelled) setLoadingStudents(false) })
    return () => { cancelled = true }
  }, [selection])

  const setStatus = (idx, status) =>
    setStudents(prev => prev.map((s, i) => (i === idx ? { ...s, status } : s)))

  const markAll = status => setStudents(prev => prev.map(s => ({ ...s, status })))

  if (loadingStudents) return <div className="flex justify-center py-16"><Loader /></div>

  if (!students || students.length === 0) {
    return (
      <Card
        title="No Students Found"
        icon={FiClipboard}
        action={<Button variant="secondary" onClick={onBack}><FiChevronLeft size={15} /> Back</Button>}
      >
        <p className="text-sm text-ink-soft">
          No active students found for Semester {selection.subjectObj?.semester}, Section {selection.section}.
          Ensure students are enrolled with the correct semester and section.
        </p>
      </Card>
    )
  }

  const present = students.filter(s => s.status === 'PRESENT').length
  const absent  = students.filter(s => s.status === 'ABSENT').length

  return (
    <Card
      title={`Mark Attendance — Sem ${selection.subjectObj?.semester} · Section ${selection.section} · ${sessionConfig.date}`}
      icon={FiClipboard}
      action={<Button variant="secondary" onClick={onBack}><FiChevronLeft size={15} /> Back</Button>}
    >
      {/* Stats + bulk actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <p className="text-sm text-ink-soft flex items-center gap-2">
          <FiClipboard size={14} />
          {students.length} students ·{' '}
          <span className="text-success font-semibold">{present} present</span> ·{' '}
          <span className="text-danger font-semibold">{absent} absent</span>
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => markAll('PRESENT')}
            className="text-xs px-3 py-1.5 rounded-lg bg-success/10 text-success hover:bg-success/20 transition-colors font-medium"
          >
            All Present
          </button>
          <button
            type="button"
            onClick={() => markAll('ABSENT')}
            className="text-xs px-3 py-1.5 rounded-lg bg-danger/10 text-danger hover:bg-danger/20 transition-colors font-medium"
          >
            All Absent
          </button>
        </div>
      </div>

      {/* Student rows */}
      <div className="overflow-x-auto mb-6">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-ink-soft border-b border-border">
              <th className="py-3 font-medium w-32">Roll No</th>
              <th className="py-3 font-medium">Name</th>
              <th className="py-3 font-medium text-right">Status</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s, idx) => (
              <tr
                key={s.studentId}
                className="border-b border-border last:border-0 hover:bg-cream-soft/40 transition-colors"
              >
                <td className="py-3 text-ink font-mono">{s.roll_number}</td>
                <td className="py-3 text-ink font-medium">{s.name}</td>
                <td className="py-3">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      aria-label={`Mark ${s.name} present`}
                      onClick={() => setStatus(idx, 'PRESENT')}
                      className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-all ${
                        s.status === 'PRESENT'
                          ? 'bg-success text-white border-success shadow-sm shadow-success/30'
                          : 'bg-transparent border-border text-ink-soft hover:border-success/60 hover:text-success'
                      }`}
                    >
                      <FiCheck size={16} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Mark ${s.name} absent`}
                      onClick={() => setStatus(idx, 'ABSENT')}
                      className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-all ${
                        s.status === 'ABSENT'
                          ? 'bg-danger text-white border-danger shadow-sm shadow-danger/30'
                          : 'bg-transparent border-border text-ink-soft hover:border-danger/60 hover:text-danger'
                      }`}
                    >
                      <FiX size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-border">
        <Button variant="secondary" onClick={onBack}>Cancel</Button>
        <Button onClick={() => onSubmit(students)} disabled={saving}>
          {saving ? 'Saving…' : 'Submit Attendance'}
        </Button>
      </div>
    </Card>
  )
}

// ─── AttendanceSummary ────────────────────────────────────────────────────────
function AttendanceSummary({ session, onViewHistory, onMarkAnother }) {
  const present     = (session.students || []).filter(s => s.status === 'PRESENT').length
  const absent      = (session.students || []).filter(s => s.status === 'ABSENT').length
  const absentList  = (session.students || []).filter(s => s.status === 'ABSENT')

  return (
    <Card title="Attendance Submitted ✓" icon={FiCheck}>
      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <div className="rounded-xl border border-success/20 bg-success/5 p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-success/15 text-success flex items-center justify-center shrink-0">
            <FiUserCheck size={18} />
          </div>
          <div>
            <p className="text-2xl font-heading font-semibold text-ink">{present}</p>
            <p className="text-xs text-ink-soft">Present</p>
          </div>
        </div>
        <div className="rounded-xl border border-danger/20 bg-danger/5 p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-danger/15 text-danger flex items-center justify-center shrink-0">
            <FiUserX size={18} />
          </div>
          <div>
            <p className="text-2xl font-heading font-semibold text-ink">{absent}</p>
            <p className="text-xs text-ink-soft">Absent</p>
          </div>
        </div>
      </div>

      {absentList.length > 0 && (
        <div className="mb-6">
          <p className="text-sm font-medium text-ink mb-2">Absent students</p>
          <ul className="space-y-1.5">
            {absentList.map(s => (
              <li key={s.studentId} className="text-sm text-ink-soft flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-danger shrink-0" />
                {s.name} <span className="font-mono text-xs">({s.roll_number})</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap justify-between items-center gap-3 pt-4 border-t border-border">
        <Button
          variant="secondary"
          onClick={() => attendanceService.downloadSessionExcel(session.id, session.subjectCode, session.date)}
        >
          <FiDownload size={16} /> Download Excel
        </Button>
        <div className="flex gap-3">
          <Button variant="outline" onClick={onViewHistory}>
            <FiList size={16} /> View History
          </Button>
          <Button onClick={onMarkAnother}>Mark Another Session</Button>
        </div>
      </div>
    </Card>
  )
}

// ─── SessionDetailModal ───────────────────────────────────────────────────────
function SessionDetailModal({ session, open, onClose, onUpdate }) {
  const [records, setRecords] = useState([])
  const [editMode, setEditMode] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (session) { setRecords(session.records || []); setEditMode(false) }
  }, [session])

  const setStatus = (idx, status) =>
    setRecords(prev => prev.map((r, i) => (i === idx ? { ...r, status } : r)))

  const handleSave = async () => {
    setSaving(true)
    try {
      await Promise.all(
        records.map(r => attendanceService.updateRecord(r.id, { status: r.status }))
      )
      toast.success('Records updated successfully.')
      onUpdate()
      setEditMode(false)
    } catch {
      toast.error('Could not update records.')
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => { setRecords(session?.records || []); setEditMode(false) }

  if (!session) return null

  const present = records.filter(r => r.status === 'PRESENT').length
  const absent  = records.filter(r => r.status === 'ABSENT').length

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={`Session #${session.session_number} — ${session.session_date}`}
    >
      {/* Summary badges */}
      <div className="flex flex-wrap gap-3 mb-5">
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-success/10 text-success text-sm font-medium">
          <FiUserCheck size={14} /> {present} Present
        </span>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-danger/10 text-danger text-sm font-medium">
          <FiUserX size={14} /> {absent} Absent
        </span>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cream-soft text-ink-soft text-sm">
          {records.length} total
        </span>
      </div>

      {records.length === 0 ? (
        <p className="text-sm text-ink-soft py-4 text-center">No records for this session.</p>
      ) : (
        <div className="overflow-x-auto max-h-80 overflow-y-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-surface z-10">
              <tr className="text-left text-ink-soft border-b border-border">
                <th className="py-2.5 font-medium w-28">Roll No</th>
                <th className="py-2.5 font-medium">Name</th>
                <th className="py-2.5 font-medium text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r, idx) => (
                <tr key={r.id} className="border-b border-border last:border-0 hover:bg-cream-soft/40 transition-colors">
                  <td className="py-2.5 font-mono text-ink">{r.student_details?.roll_number}</td>
                  <td className="py-2.5 text-ink">{r.student_details?.user_details?.name}</td>
                  <td className="py-2.5 text-right">
                    {editMode ? (
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setStatus(idx, 'PRESENT')}
                          className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-all ${
                            r.status === 'PRESENT'
                              ? 'bg-success text-white border-success'
                              : 'border-border text-ink-soft hover:border-success hover:text-success'
                          }`}
                          aria-label="Present"
                        ><FiCheck size={14} /></button>
                        <button
                          onClick={() => setStatus(idx, 'ABSENT')}
                          className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-all ${
                            r.status === 'ABSENT'
                              ? 'bg-danger text-white border-danger'
                              : 'border-border text-ink-soft hover:border-danger hover:text-danger'
                          }`}
                          aria-label="Absent"
                        ><FiX size={14} /></button>
                      </div>
                    ) : (
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                        r.status === 'PRESENT' ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'
                      }`}>
                        {r.status}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-border mt-4">
        <button
          onClick={() => attendanceService.downloadSessionExcel(session.id, session.subject_details?.code, session.session_date)}
          className="flex items-center gap-2 text-sm text-ink-soft hover:text-ink transition-colors"
        >
          <FiDownload size={15} /> Download Excel
        </button>
        <div className="flex gap-3">
          {editMode ? (
            <>
              <Button variant="secondary" onClick={handleCancel} disabled={saving}>Cancel</Button>
              <Button onClick={handleSave} disabled={saving}>
                <FiSave size={15} /> {saving ? 'Saving…' : 'Save Changes'}
              </Button>
            </>
          ) : (
            <>
              <Button variant="secondary" onClick={onClose}>Close</Button>
              <Button onClick={() => setEditMode(true)}>
                <FiEdit2 size={15} /> Edit Records
              </Button>
            </>
          )}
        </div>
      </div>
    </Modal>
  )
}

// ─── SessionHistory (Admin + Student) ─────────────────────────────────────────
function SessionHistory({ role }) {
  const isAdmin = role === 'admin'
  const { data: subjects } = useApi(
    isAdmin ? subjectService.listSubjects : () => Promise.resolve([]),
    [isAdmin]
  )

  const [filterSubject, setFilterSubject]   = useState('')
  const [filterSection, setFilterSection]   = useState('')
  const [filterDate, setFilterDate]         = useState('')
  const [expandedId, setExpandedId]         = useState(null)

  const params = useMemo(() => {
    const p = {}
    if (filterSubject) p.subject = filterSubject
    if (filterSection) p.section = filterSection
    if (filterDate)    p.date    = filterDate
    return p
  }, [filterSubject, filterSection, filterDate])

  const { data: sessions, loading: loadingSessions } = useApi(
    () => attendanceService.listSessions(params),
    [params.subject, params.section, params.date]
  )

  return (
    <Card title="Attendance Sessions" icon={FiClipboard}>
      {isAdmin && (
        <div className="grid sm:grid-cols-3 gap-4 mb-6">
          <Select label="Filter by subject" value={filterSubject} onChange={e => setFilterSubject(e.target.value)}>
            <option value="">All subjects</option>
            {subjects?.map(s => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
          </Select>
          <Select label="Filter by section" value={filterSection} onChange={e => setFilterSection(e.target.value)}>
            <option value="">All sections</option>
            {['A', 'B', 'C', 'D'].map(sec => <option key={sec} value={sec}>Section {sec}</option>)}
          </Select>
          <Input label="Filter by date" type="date" value={filterDate} onChange={e => setFilterDate(e.target.value)} />
        </div>
      )}

      <Table loading={loadingSessions} empty={(sessions || []).length === 0} emptyMessage="No attendance sessions recorded yet.">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-ink-soft border-b border-border">
              <th className="py-3 font-medium">Date</th>
              <th className="py-3 font-medium">Subject</th>
              {isAdmin && <th className="py-3 font-medium">Course</th>}
              <th className="py-3 font-medium">Sem / Sec</th>
              <th className="py-3 font-medium">Session #</th>
              {isAdmin && <th className="py-3 font-medium text-right">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {(sessions || []).map(s => (
              <>
                <tr
                  key={s.id}
                  className="border-b border-border last:border-0 hover:bg-cream-soft/50 transition-colors"
                >
                  <td className="py-3 text-ink">{s.session_date}</td>
                  <td className="py-3 text-ink font-medium">{s.subject_details?.name}</td>
                  {isAdmin && <td className="py-3 text-ink-soft">{s.course_details?.name}</td>}
                  <td className="py-3 text-ink-soft">Sem {s.semester} ({s.section})</td>
                  <td className="py-3 text-ink-soft">#{s.session_number}</td>
                  {isAdmin && (
                    <td className="py-3">
                      <div className="flex items-center justify-end gap-3 text-ink-soft">
                        <button
                          className="hover:text-blue transition-colors"
                          onClick={() => setExpandedId(expandedId === s.id ? null : s.id)}
                          aria-label="Toggle roster"
                        >
                          <FiEye size={16} />
                        </button>
                        <button
                          className="hover:text-ink transition-colors"
                          onClick={() => attendanceService.downloadSessionExcel(s.id, s.subject_details?.code, s.session_date)}
                          aria-label="Download Excel"
                        >
                          <FiDownload size={16} />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
                {isAdmin && expandedId === s.id && (
                  <tr key={`${s.id}-detail`}>
                    <td colSpan={6} className="py-3 bg-cream-soft/30 px-4">
                      {(s.records || []).length === 0 ? (
                        <span className="text-xs text-ink-soft">No records on this session.</span>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {(s.records || []).map(r => (
                            <span
                              key={r.id}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                                r.status === 'PRESENT' ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger'
                              }`}
                            >
                              {r.student_details?.user_details?.name || r.student_details?.roll_number}
                              {' '}({r.student_details?.roll_number})
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                  </tr>
                )}
              </>
            ))}
          </tbody>
        </table>
      </Table>
    </Card>
  )
}
