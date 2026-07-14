import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { FiPlus, FiEdit2, FiTrash2, FiUsers, FiUnlock, FiSlash } from 'react-icons/fi'
import { getErrorMessage } from '../../utils/errors'
import DashboardLayout from '../../layouts/DashboardLayout'
import Card from '../../components/Card'
import Button from '../../components/Button'
import Modal from '../../components/Modal'
import ConfirmDialog from '../../components/ConfirmDialog'
import Input from '../../components/Input'
import Select from '../../components/Select'
import Table from '../../components/Table'
import { useApi } from '../../hooks/useApi'
import * as studentService from '../../services/studentService'
import * as departmentService from '../../services/departmentService'
import * as courseService from '../../services/courseService'
import toast from 'react-hot-toast'

export default function Students() {
  const { data: students, loading, error, reload } = useApi(studentService.listStudents)
  const { data: departments } = useApi(departmentService.listDepartments)
  const { data: courses } = useApi(courseService.listCourses)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deactivateTarget, setDeactivateTarget] = useState(null)
  const [unblockTarget, setUnblockTarget] = useState(null)
  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const openAdd = () => {
    setEditing(null)
    reset({
      name: '', email: '', password: '', roll_number: '',
      semester: 1, section: 'A', department: '', course: '',
      admission_year: new Date().getFullYear(), phone: '',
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
    if (editing) delete payload.password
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

  const handleDeactivate = async () => {
    if (!deactivateTarget) return
    try {
      await studentService.deleteStudent(deactivateTarget.id)
      toast.success('Student deactivated')
      reload()
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not deactivate student.'))
    } finally {
      setDeactivateTarget(null)
    }
  }

  const handleUnblock = async () => {
    if (!unblockTarget) return
    try {
      await studentService.unblockStudent(unblockTarget.id)
      toast.success('Access restored')
      reload()
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not restore access.'))
    } finally {
      setUnblockTarget(null)
    }
  }

  return (
    <DashboardLayout title="Students">
      <Card
        title={`Students${students ? ` (${students.length})` : ''}`}
        icon={FiUsers}
        action={<Button onClick={openAdd}><FiPlus size={16} /> Add Student</Button>}
      >
        <Table loading={loading} error={error} empty={students && students.length === 0} emptyMessage="No students yet — add the first one.">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-ink-soft border-b border-border">
                <th className="py-3 font-medium">Roll No</th>
                <th className="py-3 font-medium">Name</th>
                <th className="py-3 font-medium">Email</th>
                <th className="py-3 font-medium">Department</th>
                <th className="py-3 font-medium">Course</th>
                <th className="py-3 font-medium">Semester / Sec</th>
                <th className="py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {students?.map((s) => (
                <tr key={s.id} className="border-b border-border last:border-0 hover:bg-cream-soft/50 transition-colors">
                  <td className="py-3 text-ink font-mono">{s.roll_number}</td>
                  <td className="py-3 text-ink font-medium">
                    <div className="flex items-center gap-2">
                      {s.user_details?.name}
                      {s.is_blocked && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide bg-danger/15 text-danger">
                          <FiSlash size={10} /> Blocked
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 text-ink-soft">{s.user_details?.email}</td>
                  <td className="py-3 text-ink-soft">{s.department_details?.name || 'N/A'}</td>
                  <td className="py-3 text-ink-soft">{s.course_details?.name || 'N/A'}</td>
                  <td className="py-3 text-ink-soft">Sem {s.semester} (Sec {s.section})</td>
                  <td className="py-3">
                    <div className="flex items-center justify-end gap-3 text-ink-soft">
                      {s.is_blocked && (
                        <button className="hover:text-success transition-colors" onClick={() => setUnblockTarget(s)} title="Restore access">
                          <FiUnlock size={16} />
                        </button>
                      )}
                      <button className="hover:text-ink transition-colors" onClick={() => openEdit(s)}><FiEdit2 size={16} /></button>
                      <button className="hover:text-danger transition-colors" onClick={() => setDeactivateTarget(s)}><FiTrash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Table>
      </Card>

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
            {departments?.map((d) => <option key={d.id} value={d.id}>{d.name} ({d.code})</option>)}
          </Select>
          <Select label="Course" error={errors.course?.message} {...register('course', { required: 'Course is required' })}>
            <option value="">Select Course</option>
            {courses?.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.code})</option>)}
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

      <ConfirmDialog
        open={!!deactivateTarget}
        onClose={() => setDeactivateTarget(null)}
        onConfirm={handleDeactivate}
        title="Deactivate Student"
        message={`Deactivate "${deactivateTarget?.user_details?.name}"? Their account will be disabled but data is preserved.`}
        confirmLabel="Deactivate"
        variant="danger"
      />

      <ConfirmDialog
        open={!!unblockTarget}
        onClose={() => setUnblockTarget(null)}
        onConfirm={handleUnblock}
        title="Restore Student Access"
        message={`Restore access for "${unblockTarget?.user_details?.name}"? Their flag count stays on record.`}
        confirmLabel="Restore Access"
        variant="primary"
      />
    </DashboardLayout>
  )
}
