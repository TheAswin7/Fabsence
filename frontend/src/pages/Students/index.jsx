import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { FiPlus, FiEdit2, FiTrash2, FiUsers, FiUnlock, FiSlash, FiCamera, FiSearch } from 'react-icons/fi'
import { getErrorMessage } from '../../utils/errors'
import DashboardLayout from '../../layouts/DashboardLayout'
import Card from '../../components/Card'
import Button from '../../components/Button'
import Modal from '../../components/Modal'
import Input from '../../components/Input'
import Select from '../../components/Select'
import Table from '../../components/Table'
import { useApi } from '../../hooks/useApi'
import * as studentService from '../../services/studentService'
import * as departmentService from '../../services/departmentService'
import * as courseService from '../../services/courseService'
import toast from 'react-hot-toast'
import FaceEnrollment from '../../components/FaceEnrollment'

export default function Students() {
  const { data: students, loading, error, reload } = useApi(studentService.listStudents)
  const { data: departments } = useApi(departmentService.listDepartments)
  const { data: courses } = useApi(courseService.listCourses)

  const [searchQuery, setSearchQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)

  const filteredStudents = students?.filter((s) => {
    const query = searchQuery.toLowerCase()
    return (
      s.roll_number?.toLowerCase().includes(query) ||
      s.user_details?.name?.toLowerCase().includes(query) ||
      s.user_details?.email?.toLowerCase().includes(query) ||
      (s.department_details?.name || '').toLowerCase().includes(query) ||
      (s.course_details?.name || '').toLowerCase().includes(query)
    )
  })
  const [faceStudent, setFaceStudent] = useState(null)
  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const openAdd = () => {
    setEditing(null)
    reset({
      name: '',
      email: '',
      password: '',
      roll_number: '',
      semester: 1,
      section: 'A',
      department: '',
      course: '',
      admission_year: new Date().getFullYear(),
      phone: '',
    })
    setModalOpen(true)
  }

  const openEdit = (s) => {
    setEditing(s)
    reset({
      name: s.user_details?.name || '',
      email: s.user_details?.email || '',
      password: '',
      roll_number: s.roll_number,
      semester: s.semester,
      section: s.section,
      department: s.department || '',
      course: s.course || '',
      admission_year: s.admission_year,
      phone: s.phone || '',
    })
    setModalOpen(true)
  }

  const onSubmit = async (formData) => {
    const payload = {
      ...formData,
      semester: parseInt(formData.semester),
      admission_year: parseInt(formData.admission_year),
    }
    if (editing) delete payload.password // password isn't editable from this form

    try {
      if (editing) {
        await studentService.updateStudent(editing.id, payload)
        toast.success('Student updated successfully')
      } else {
        await studentService.createStudent(payload)
        toast.success('Student added successfully')
      }
      setModalOpen(false)
      reload()
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not save student.'))
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to deactivate this student?')) return
    try {
      await studentService.deleteStudent(id)
      toast.success('Student deactivated')
      reload()
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not deactivate student.'))
    }
  }

  const handleUnblock = async (id) => {
    if (!window.confirm('Restore this student\'s access? Their flag count stays on record.')) return
    try {
      await studentService.unblockStudent(id)
      toast.success('Access restored')
      reload()
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not restore access.'))
    }
  }

  return (
    <DashboardLayout title="Students">
      <Card
        title={`Students${students ? ` (${students.length})` : ''}`}
        icon={FiUsers}
        action={<Button onClick={openAdd}><FiPlus size={16} /> Add Student</Button>}
      >
        <div className="mb-4">
          <Input
            icon={FiSearch}
            placeholder="Search students by name, roll number, department, or course..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Table 
          loading={loading} 
          error={error} 
          empty={filteredStudents && filteredStudents.length === 0} 
          emptyMessage={searchQuery ? "No matching students found." : "No students yet — add the first one."}
        >
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-ink-soft border-b border-border">
                <th className="py-3 pr-4 font-medium">Roll No</th>
                <th className="py-3 pr-4 font-medium">Name</th>
                <th className="py-3 pr-4 font-medium">Email</th>
                <th className="py-3 pr-4 font-medium">Department</th>
                <th className="py-3 pr-4 font-medium">Course</th>
                <th className="py-3 pr-4 font-medium">Semester / Sec</th>
                <th className="py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents?.map((s) => (
                <tr key={s.id} className="border-b border-border last:border-0 hover:bg-cream-soft/50 transition-colors">
                  <td className="py-3 pr-4 text-ink font-mono">{s.roll_number}</td>
                  <td className="py-3 pr-4 text-ink font-medium">
                    <div className="flex items-center gap-2">
                      {s.user_details?.name}
                      {s.has_face_profile && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                          <FiCamera size={10} /> Face Enrolled
                        </span>
                      )}
                      {s.is_blocked && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide bg-danger/15 text-danger">
                          <FiSlash size={10} /> Blocked
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-ink-soft">{s.user_details?.email}</td>
                  <td className="py-3 pr-4 text-ink-soft">{s.department_details?.name || 'N/A'}</td>
                  <td className="py-3 pr-4 text-ink-soft">{s.course_details?.name || 'N/A'}</td>
                  <td className="py-3 pr-4 text-ink-soft">Sem {s.semester} (Sec {s.section})</td>
                  <td className="py-3">
                    <div className="flex items-center justify-end gap-3 text-ink-soft">
                      {s.is_blocked && (
                        <button className="hover:text-success transition-colors" onClick={() => handleUnblock(s.id)} title="Restore access"><FiUnlock size={16} /></button>
                      )}
                      <button className="hover:text-ink transition-colors" onClick={() => openEdit(s)}><FiEdit2 size={16} /></button>
                      <button className="hover:text-blue transition-colors" onClick={() => setFaceStudent(s)} title={s.has_face_profile ? 'Replace face profile' : 'Enroll face profile'}>
                        <FiCamera size={16} />
                      </button>
                      <button className="hover:text-danger transition-colors" onClick={() => handleDelete(s.id)}><FiTrash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Table>
      </Card>

      <FaceEnrollment
        student={faceStudent}
        onClose={() => setFaceStudent(null)}
        onSaved={() => {
          toast.success('Face profile enrolled')
          setFaceStudent(null)
          reload()
        }}
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Student' : 'Add Student'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Full Name" error={errors.name?.message} {...register('name', { required: 'Full name is required' })} />
          <Input label="Email" type="email" error={errors.email?.message} {...register('email', { required: 'Email is required' })} />
          {!editing && (
            <Input label="Password" type="password" error={errors.password?.message} {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'At least 6 characters' } })} />
          )}
          <Input label="Roll Number" error={errors.roll_number?.message} {...register('roll_number', { required: 'Roll number is required' })} />

          <Select label="Department" error={errors.department?.message} {...register('department', { required: 'Department is required' })}>
            <option value="">Select Department</option>
            {departments?.map((d) => (
              <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
            ))}
          </Select>

          <Select label="Course" error={errors.course?.message} {...register('course', { required: 'Course is required' })}>
            <option value="">Select Course</option>
            {courses?.map((c) => (
              <option key={c.id} value={c.id}>{c.name} ({c.code})</option>
            ))}
          </Select>

          <div className="grid grid-cols-2 gap-4">
            <Input label="Semester" type="number" min={1} error={errors.semester?.message} {...register('semester', { required: 'Semester is required', min: 1 })} />
            <Input label="Section" error={errors.section?.message} {...register('section', { required: 'Section is required' })} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input label="Admission Year" type="number" error={errors.admission_year?.message} {...register('admission_year', { required: 'Admission year is required' })} />
            <Input label="Phone" error={errors.phone?.message} {...register('phone')} />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">{editing ? 'Save Changes' : 'Add Student'}</Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  )
}
