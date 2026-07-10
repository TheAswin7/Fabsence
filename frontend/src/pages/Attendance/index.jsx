import { Fragment, useMemo, useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import DashboardLayout from '../../layouts/DashboardLayout'
import Card from '../../components/Card'
import Button from '../../components/Button'
import Select from '../../components/Select'
import Input from '../../components/Input'
import Table from '../../components/Table'
import { useApi } from '../../hooks/useApi'
import * as subjectService from '../../services/subjectService'
import * as studentService from '../../services/studentService'
import * as attendanceService from '../../services/attendanceService'
import * as facultyService from '../../services/facultyService'
import toast from 'react-hot-toast'
import {
  FiCalendar, FiPlus, FiClipboard, FiCheck, FiX, FiDownload,
  FiUserCheck, FiUserX, FiEye,
} from 'react-icons/fi'

export default function Attendance() {
  const { user } = useAuth()
  const role = user?.role?.toLowerCase()

  return (
    <DashboardLayout title="Attendance Management">
      {role === 'faculty' && <FacultyMarking />}
      {(role === 'student' || role === 'admin') && <SessionHistory role={role} />}
    </DashboardLayout>
  )
}

function FacultyMarking() {
  const { user } = useAuth()
  // Faculty should only ever see their own assigned subjects here, not
  // every subject in the org — the backend already rejects a session for
  // an unassigned subject at submit time, but showing every subject in
  // the dropdown made that a confusing after-the-fact 403 instead of
  // just not being an option.
  const { data: myFaculty, loading: loadingMyFaculty } = useApi(
    user?.faculty_profile_id ? () => facultyService.getFaculty(user.faculty_profile_id) : () => Promise.resolve(null),
    [user?.faculty_profile_id]
  )
  const subjects = myFaculty?.assigned_subjects_details?.map(fs => fs.subject_details) || []
  const { data: allStudents } = useApi(studentService.listStudents)

  const [step, setStep] = useState('form') // 'form' | 'marking' | 'summary'
  const [selectedSubject, setSelectedSubject] = useState('')
  const [semester, setSemester] = useState(1)
  const [section, setSection] = useState('A')
  const [sessionNum, setSessionNum] = useState(1)
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [studentsToMark, setStudentsToMark] = useState([])
  const [saving, setSaving] = useState(false)
  const [completedSession, setCompletedSession] = useState(null)

  const handleStartMarking = () => {
    if (!selectedSubject) {
      toast.error('Please select a subject')
      return
    }

    const filtered = allStudents?.filter(
      s => parseInt(s.semester) === parseInt(semester) && s.section.toLowerCase() === section.toLowerCase()
    ) || []

    if (filtered.length === 0) {
      toast.error('No students found matching this semester and section.')
      return
    }

    setStudentsToMark(filtered.map(s => ({
      studentId: s.id,
      roll_number: s.roll_number,
      name: s.user_details?.name || 'Unknown',
      status: 'PRESENT',
    })))
    setStep('marking')
  }

  const setStatus = (index, status) => {
    setStudentsToMark(prev => prev.map((item, idx) => (idx === index ? { ...item, status } : item)))
  }

  const presentCount = studentsToMark.filter(s => s.status === 'PRESENT').length
  const absentStudents = studentsToMark.filter(s => s.status === 'ABSENT')

  const handleSubmitAttendance = async () => {
    setSaving(true)
    try {
      const subjectObj = subjects.find(s => s.id === selectedSubject)
      if (!subjectObj) throw new Error('Subject not found')

      const session = await attendanceService.createSession({
        subjectId: subjectObj.id,
        courseId: subjectObj.course,
        semester: parseInt(semester),
        section,
        sessionDate: date,
        sessionNumber: parseInt(sessionNum),
        records: studentsToMark.map(s => ({
          studentId: s.studentId,
          status: s.status,
        })),
      })

      setCompletedSession({ id: session.id, subjectName: subjectObj.name, subjectCode: subjectObj.code, date })
      setStep('summary')
    } catch (err) {
      console.error(err)
      toast.error(err.response?.data?.message || 'Failed to submit attendance.')
    } finally {
      setSaving(false)
    }
  }

  const startOver = () => {
    setStep('form')
    setStudentsToMark([])
    setCompletedSession(null)
  }

  return (
    <div className="space-y-6">
      {step === 'form' && (
        <Card title="Start Attendance Session" icon={FiCalendar}>
          <div className="space-y-4 max-w-xl">
            <Select label="Subject" value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)} disabled={loadingMyFaculty}>
              <option value="">{loadingMyFaculty ? 'Loading your subjects…' : 'Select Subject'}</option>
              {subjects?.map(s => (
                <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
              ))}
            </Select>
            {!loadingMyFaculty && subjects.length === 0 && (
              <p className="text-xs text-warning">
                No subjects assigned to you yet — ask your admin to assign one from the Faculty page.
              </p>
            )}

            <div className="grid grid-cols-2 gap-4">
              <Select label="Semester" value={semester} onChange={e => setSemester(e.target.value)}>
                {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                  <option key={sem} value={sem}>Semester {sem}</option>
                ))}
              </Select>
              <Select label="Section" value={section} onChange={e => setSection(e.target.value)}>
                {['A', 'B', 'C', 'D'].map(sec => (
                  <option key={sec} value={sec}>Section {sec}</option>
                ))}
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input label="Session Number" type="number" min={1} value={sessionNum} onChange={e => setSessionNum(e.target.value)} />
              <Input label="Date" type="date" value={date} onChange={e => setDate(e.target.value)} />
            </div>

            <Button onClick={handleStartMarking} className="w-full">
              <FiPlus size={16} /> Start Attendance
            </Button>
          </div>
        </Card>
      )}

      {step === 'marking' && (
        <Card
          title={`Mark Attendance - Sem ${semester} (Sec ${section})`}
          icon={FiClipboard}
          action={<Button variant="secondary" onClick={() => setStep('form')}>Back</Button>}
        >
          <p className="text-sm text-ink-soft mb-6 flex items-center gap-1.5">
            <FiClipboard size={14} /> Total students: {studentsToMark.length} ·{' '}
            <span className="text-success font-medium">{presentCount} present</span> ·{' '}
            <span className="text-danger font-medium">{absentStudents.length} absent</span>
          </p>

          <div className="overflow-x-auto mb-6">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-ink-soft border-b border-border">
                  <th className="py-3 font-medium">Roll Number</th>
                  <th className="py-3 font-medium">Name</th>
                  <th className="py-3 font-medium text-right">Mark</th>
                </tr>
              </thead>
              <tbody>
                {studentsToMark.map((s, idx) => (
                  <tr key={s.studentId} className="border-b border-border last:border-0 hover:bg-cream-soft/50 transition-colors">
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
                              : 'bg-transparent border-border text-ink-soft hover:border-success/50 hover:text-success'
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
                              : 'bg-transparent border-border text-ink-soft hover:border-danger/50 hover:text-danger'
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
            <Button variant="secondary" onClick={() => setStep('form')}>Cancel</Button>
            <Button onClick={handleSubmitAttendance} disabled={saving}>
              {saving ? 'Saving...' : 'Submit Attendance'}
            </Button>
          </div>
        </Card>
      )}

      {step === 'summary' && completedSession && (
        <Card title="Attendance Submitted" icon={FiCheck}>
          <div className="grid sm:grid-cols-2 gap-4 mb-6">
            <div className="rounded-xl border border-success/20 bg-success/5 p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-success/15 text-success flex items-center justify-center shrink-0">
                <FiUserCheck size={18} />
              </div>
              <div>
                <p className="text-2xl font-heading font-semibold text-ink">{presentCount}</p>
                <p className="text-xs text-ink-soft">Present</p>
              </div>
            </div>
            <div className="rounded-xl border border-danger/20 bg-danger/5 p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-danger/15 text-danger flex items-center justify-center shrink-0">
                <FiUserX size={18} />
              </div>
              <div>
                <p className="text-2xl font-heading font-semibold text-ink">{absentStudents.length}</p>
                <p className="text-xs text-ink-soft">Absent</p>
              </div>
            </div>
          </div>

          {absentStudents.length > 0 && (
            <div className="mb-6">
              <p className="text-sm font-medium text-ink mb-2">Absent students</p>
              <ul className="space-y-1.5">
                {absentStudents.map(s => (
                  <li key={s.studentId} className="text-sm text-ink-soft flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-danger" />
                    {s.name} <span className="font-mono text-xs">({s.roll_number})</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap justify-between items-center gap-3 pt-4 border-t border-border">
            <Button
              variant="secondary"
              onClick={() => attendanceService.downloadSessionExcel(completedSession.id, completedSession.subjectCode, completedSession.date)}
            >
              <FiDownload size={16} /> Download Excel
            </Button>
            <Button onClick={startOver}>Mark Another Session</Button>
          </div>
        </Card>
      )}
    </div>
  )
}

function SessionHistory({ role }) {
  const { data: subjects } = useApi(role === 'admin' ? subjectService.listSubjects : () => Promise.resolve([]), [role])
  const [filterSubject, setFilterSubject] = useState('')
  const [filterDate, setFilterDate] = useState('')
  const [expandedId, setExpandedId] = useState(null)

  const params = useMemo(() => {
    const p = {}
    if (filterSubject) p.subject = filterSubject
    if (filterDate) p.date = filterDate
    return p
  }, [filterSubject, filterDate])

  const { data: sessions, loading: loadingSessions } = useApi(
    () => attendanceService.listSessions(params),
    [params.subject, params.date]
  )

  return (
    <Card title="Attendance Sessions History" icon={FiClipboard}>
      {role === 'admin' && (
        <div className="grid sm:grid-cols-2 gap-4 mb-6 max-w-xl">
          <Select label="Filter by subject" value={filterSubject} onChange={e => setFilterSubject(e.target.value)}>
            <option value="">All subjects</option>
            {subjects?.map(s => (
              <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
            ))}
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
              <th className="py-3 font-medium">Course</th>
              <th className="py-3 font-medium">Sem/Sec</th>
              <th className="py-3 font-medium">Session No</th>
              {role === 'admin' && <th className="py-3 font-medium text-right">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {(sessions || []).map(s => (
              <Fragment key={s.id}>
                <tr className="border-b border-border last:border-0 hover:bg-cream-soft/50 transition-colors">
                  <td className="py-3 text-ink">{s.session_date}</td>
                  <td className="py-3 text-ink font-medium">{s.subject_details?.name}</td>
                  <td className="py-3 text-ink-soft">{s.course_details?.name}</td>
                  <td className="py-3 text-ink-soft">Sem {s.semester} ({s.section})</td>
                  <td className="py-3 text-ink-soft">Session {s.session_number}</td>
                  {role === 'admin' && (
                    <td className="py-3">
                      <div className="flex items-center justify-end gap-3 text-ink-soft">
                        <button
                          className="hover:text-blue transition-colors"
                          onClick={() => setExpandedId(expandedId === s.id ? null : s.id)}
                          aria-label="View roster"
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
                {role === 'admin' && expandedId === s.id && (
                  <tr>
                    <td colSpan={6} className="py-3 bg-cream-soft/40">
                      <div className="flex flex-wrap gap-2 px-2">
                        {(s.records || []).length === 0 && (
                          <span className="text-xs text-ink-soft">No records on this session.</span>
                        )}
                        {(s.records || []).map(r => (
                          <span
                            key={r.id}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                              r.status === 'PRESENT' ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger'
                            }`}
                          >
                            {r.student_details?.user_details?.name || r.student_details?.roll_number} ({r.student_details?.roll_number})
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </Table>
    </Card>
  )
}
