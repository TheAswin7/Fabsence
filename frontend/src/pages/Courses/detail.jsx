import { useNavigate, useParams } from 'react-router-dom'
import { FiArrowLeft, FiBookOpen, FiGrid, FiLayers, FiUsers, FiCalendar, FiCheckCircle } from 'react-icons/fi'
import DashboardLayout from '../../layouts/DashboardLayout'
import Card from '../../components/Card'
import Button from '../../components/Button'
import Table from '../../components/Table'
import Loader from '../../components/Loader'
import { useApi } from '../../hooks/useApi'
import * as courseService from '../../services/courseService'
import * as subjectService from '../../services/subjectService'
import * as studentService from '../../services/studentService'

export default function CourseDetail() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { data: course, loading: loadingCourse, error: courseError } = useApi(
    () => courseService.getCourse(id),
    [id]
  )
  const { data: subjects, loading: loadingSubjects } = useApi(
    () => subjectService.listSubjects(),
    [id]
  )
  const { data: students, loading: loadingStudents } = useApi(
    () => studentService.listStudents(),
    [id]
  )

  // Filter subjects and students for this course (client-side)
  const courseSubjects = (subjects || []).filter(s => s.course === id || s.course_details?.id === id)
  const courseStudents = (students || []).filter(s => s.course === id || s.course_details?.id === id)

  if (loadingCourse) {
    return (
      <DashboardLayout title="Course Detail">
        <div className="flex justify-center py-20"><Loader /></div>
      </DashboardLayout>
    )
  }

  if (courseError || !course) {
    return (
      <DashboardLayout title="Course Detail">
        <div className="text-center py-20">
          <p className="text-ink-soft mb-4">Course not found.</p>
          <Button variant="secondary" onClick={() => navigate('/admin/courses')}>
            <FiArrowLeft size={16} /> Back to Courses
          </Button>
        </div>
      </DashboardLayout>
    )
  }

  const dept = course.department_details

  return (
    <DashboardLayout title={course.name}>
      {/* Back nav */}
      <div className="mb-6">
        <button
          onClick={() => navigate('/admin/courses')}
          className="flex items-center gap-2 text-sm text-ink-soft hover:text-ink transition-colors"
        >
          <FiArrowLeft size={16} /> Back to Courses
        </button>
      </div>

      {/* Hero header */}
      <div className="bg-gradient-to-br from-blue/10 via-surface to-surface border border-blue/20 rounded-2xl p-6 mb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold uppercase tracking-wide text-blue bg-blue/10 px-2.5 py-1 rounded-full">
                {course.code}
              </span>
              {course.is_active !== false && (
                <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-success bg-success/10 px-2.5 py-1 rounded-full">
                  <FiCheckCircle size={11} /> Active
                </span>
              )}
            </div>
            <h1 className="font-heading font-bold text-ink text-2xl mb-1">{course.name}</h1>
            {dept && (
              <p className="text-sm text-ink-soft">
                Department of {dept.name} ({dept.code})
              </p>
            )}
          </div>
          <div className="flex gap-6 text-center">
            <div className="bg-surface rounded-xl px-5 py-3 border border-border shadow-sm">
              <p className="text-2xl font-heading font-bold text-ink">{course.duration_years}</p>
              <p className="text-xs text-ink-soft mt-0.5">Years</p>
            </div>
            <div className="bg-surface rounded-xl px-5 py-3 border border-border shadow-sm">
              <p className="text-2xl font-heading font-bold text-ink">{course.total_semesters}</p>
              <p className="text-xs text-ink-soft mt-0.5">Semesters</p>
            </div>
            <div className="bg-surface rounded-xl px-5 py-3 border border-border shadow-sm">
              <p className="text-2xl font-heading font-bold text-ink">{courseStudents.length}</p>
              <p className="text-xs text-ink-soft mt-0.5">Students</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Department card */}
        <div className="lg:col-span-1">
          <Card title="Department" icon={FiGrid}>
            {dept ? (
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-ink-soft mb-0.5">Name</p>
                  <p className="font-medium text-ink">{dept.name}</p>
                </div>
                <div>
                  <p className="text-xs text-ink-soft mb-0.5">Code</p>
                  <p className="font-mono text-ink">{dept.code}</p>
                </div>
                {dept.description && (
                  <div>
                    <p className="text-xs text-ink-soft mb-0.5">Description</p>
                    <p className="text-sm text-ink-soft leading-relaxed">{dept.description}</p>
                  </div>
                )}
                <div className="pt-3 border-t border-border">
                  <div className="flex items-center gap-2 text-sm text-ink-soft">
                    <FiCalendar size={14} />
                    <span>{course.duration_years * 2 } semesters over {course.duration_years} years</span>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-ink-soft">No department linked.</p>
            )}
          </Card>
        </div>

        {/* Subjects table */}
        <div className="lg:col-span-2">
          <Card title={`Subjects (${courseSubjects.length})`} icon={FiLayers}>
            <Table
              loading={loadingSubjects}
              empty={courseSubjects.length === 0}
              emptyMessage="No subjects linked to this course yet."
            >
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-ink-soft border-b border-border">
                    <th className="py-2.5 font-medium">Code</th>
                    <th className="py-2.5 font-medium">Name</th>
                    <th className="py-2.5 font-medium">Semester</th>
                  </tr>
                </thead>
                <tbody>
                  {courseSubjects.map(s => (
                    <tr key={s.id} className="border-b border-border last:border-0 hover:bg-cream-soft/50 transition-colors">
                      <td className="py-2.5 font-mono text-ink">{s.code}</td>
                      <td className="py-2.5 font-medium text-ink">{s.name}</td>
                      <td className="py-2.5 text-ink-soft">Sem {s.semester}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Table>
          </Card>
        </div>
      </div>

      {/* Students table */}
      <div className="mt-6">
        <Card title={`Enrolled Students (${courseStudents.length})`} icon={FiUsers}>
          <Table
            loading={loadingStudents}
            empty={courseStudents.length === 0}
            emptyMessage="No students enrolled in this course yet."
          >
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-ink-soft border-b border-border">
                  <th className="py-2.5 font-medium">Roll No</th>
                  <th className="py-2.5 font-medium">Name</th>
                  <th className="py-2.5 font-medium">Semester</th>
                  <th className="py-2.5 font-medium">Section</th>
                  <th className="py-2.5 font-medium">Admission Year</th>
                </tr>
              </thead>
              <tbody>
                {courseStudents.map(s => (
                  <tr key={s.id} className="border-b border-border last:border-0 hover:bg-cream-soft/50 transition-colors">
                    <td className="py-2.5 font-mono text-ink">{s.roll_number}</td>
                    <td className="py-2.5 font-medium text-ink">{s.user_details?.name}</td>
                    <td className="py-2.5 text-ink-soft">Sem {s.semester}</td>
                    <td className="py-2.5 text-ink-soft">Section {s.section}</td>
                    <td className="py-2.5 text-ink-soft">{s.admission_year}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Table>
        </Card>
      </div>
    </DashboardLayout>
  )
}
