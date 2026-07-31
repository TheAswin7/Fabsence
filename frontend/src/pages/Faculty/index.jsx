import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { FiPlus, FiEdit2, FiTrash2, FiUserCheck, FiBookOpen, FiX, FiSearch } from 'react-icons/fi'
import { getErrorMessage } from '../../utils/errors'
import DashboardLayout from '../../layouts/DashboardLayout'
import Card from '../../components/Card'
import Button from '../../components/Button'
import Modal from '../../components/Modal'
import Input from '../../components/Input'
import Select from '../../components/Select'
import Table from '../../components/Table'
import { useApi } from '../../hooks/useApi'
import * as facultyService from '../../services/facultyService'
import * as departmentService from '../../services/departmentService'
import * as subjectService from '../../services/subjectService'
import toast from 'react-hot-toast'

// e.g. "2026-27" for anything from July 2026 onward, "2025-26" before that —
// just a sane default the admin can still edit before assigning.
function defaultAcademicYear() {
  const now = new Date()
  const startYear = now.getMonth() >= 5 ? now.getFullYear() : now.getFullYear() - 1
  return `${startYear}-${String(startYear + 1).slice(-2)}`
}

export default function Faculty() {
  const { data: faculty, loading, error, reload } = useApi(facultyService.listFaculty)
  const { data: departments } = useApi(departmentService.listDepartments)
  const { data: subjects } = useApi(subjectService.listSubjects)
  const [searchQuery, setSearchQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const [subjectsModalFaculty, setSubjectsModalFaculty] = useState(null)

  const filteredFaculty = faculty?.filter((f) => {
    const query = searchQuery.toLowerCase()
    return (
      f.employee_code?.toLowerCase().includes(query) ||
      f.user_details?.name?.toLowerCase().includes(query) ||
      f.user_details?.email?.toLowerCase().includes(query) ||
      (f.department_details?.name || '').toLowerCase().includes(query) ||
      (f.designation || '').toLowerCase().includes(query)
    )
  })
  const [assignSubjectId, setAssignSubjectId] = useState('')
  const [assignYear, setAssignYear] = useState(defaultAcademicYear())
  const [assigning, setAssigning] = useState(false)

  const openAdd = () => {
    setEditing(null)
    reset({
      name: '',
      email: '',
      password: '',
      employee_code: '',
      department: '',
      designation: '',
      phone: '',
    })
    setModalOpen(true)
  }

  const openEdit = (f) => {
    setEditing(f)
    reset({
      name: f.user_details?.name || '',
      email: f.user_details?.email || '',
      password: '',
      employee_code: f.employee_code,
      department: f.department || '',
      designation: f.designation || '',
      phone: f.phone || '',
    })
    setModalOpen(true)
  }

  const onSubmit = async (formData) => {
    const payload = { ...formData }
    if (editing) delete payload.password

    try {
      if (editing) {
        await facultyService.updateFaculty(editing.id, payload)
        toast.success('Faculty updated successfully')
      } else {
        await facultyService.createFaculty(payload)
        toast.success('Faculty added successfully')
      }
      setModalOpen(false)
      reload()
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not save faculty member.'))
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this faculty member?')) return
    try {
      await facultyService.deleteFaculty(id)
      toast.success('Faculty removed')
      reload()
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete faculty member.'))
    }
  }

  const handleAssignSubject = async (e) => {
    e.preventDefault()
    if (!assignSubjectId || !assignYear.trim()) return
    setAssigning(true)
    try {
      await facultyService.assignSubject(subjectsModalFaculty.id, { subjectId: assignSubjectId, academicYear: assignYear.trim() })
      toast.success('Subject assigned')
      setAssignSubjectId('')
      reload()
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not assign subject.'))
    } finally {
      setAssigning(false)
    }
  }

  const handleUnassignSubject = async (facultySubjectId) => {
    try {
      await facultyService.unassignSubject(facultySubjectId)
      toast.success('Subject unassigned')
      reload()
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not unassign subject.'))
    }
  }

  // Keep the modal's data in sync once `faculty` reloads after an assign/unassign.
  const liveSubjectsModalFaculty = subjectsModalFaculty
    ? faculty?.find(f => f.id === subjectsModalFaculty.id) || subjectsModalFaculty
    : null

  return (
    <DashboardLayout title="Faculty">
      <Card
        title={`Faculty${faculty ? ` (${faculty.length})` : ''}`}
        icon={FiUserCheck}
        action={<Button onClick={openAdd}><FiPlus size={16} /> Add Faculty</Button>}
      >
        <div className="mb-4">
          <Input
            icon={FiSearch}
            placeholder="Search faculty by name, employee code, department, or designation..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Table 
          loading={loading} 
          error={error} 
          empty={filteredFaculty && filteredFaculty.length === 0} 
          emptyMessage={searchQuery ? "No matching faculty found." : "No faculty yet — add the first one."}
        >
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-ink-soft border-b border-border">
                <th className="py-3 pr-4 font-medium">Employee Code</th>
                <th className="py-3 pr-4 font-medium">Name</th>
                <th className="py-3 pr-4 font-medium">Email</th>
                <th className="py-3 pr-4 font-medium">Department</th>
                <th className="py-3 pr-4 font-medium">Subjects</th>
                <th className="py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredFaculty?.map((f) => (
                <tr key={f.id} className="border-b border-border last:border-0 hover:bg-cream-soft/50 transition-colors">
                  <td className="py-3 pr-4 text-ink font-mono">{f.employee_code}</td>
                  <td className="py-3 pr-4 text-ink font-medium">{f.user_details?.name}</td>
                  <td className="py-3 pr-4 text-ink-soft">{f.user_details?.email}</td>
                  <td className="py-3 pr-4 text-ink-soft">{f.department_details?.name || 'N/A'}</td>
                  <td className="py-3 pr-4 text-ink-soft">{f.assigned_subjects_details?.length || 0}</td>
                  <td className="py-3">
                    <div className="flex items-center justify-end gap-3 text-ink-soft">
                      <button className="hover:text-blue transition-colors" onClick={() => setSubjectsModalFaculty(f)} title="Manage subjects"><FiBookOpen size={16} /></button>
                      <button className="hover:text-ink transition-colors" onClick={() => openEdit(f)}><FiEdit2 size={16} /></button>
                      <button className="hover:text-danger transition-colors" onClick={() => handleDelete(f.id)}><FiTrash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Table>
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Faculty' : 'Add Faculty'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Full Name" error={errors.name?.message} {...register('name', { required: 'Full name is required' })} />
          <Input label="Email" type="email" error={errors.email?.message} {...register('email', { required: 'Email is required' })} />
          {!editing && (
            <Input label="Password" type="password" error={errors.password?.message} {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'At least 6 characters' } })} />
          )}
          <Input label="Employee Code" error={errors.employee_code?.message} {...register('employee_code', { required: 'Employee code is required' })} />

          <Select label="Department" error={errors.department?.message} {...register('department', { required: 'Department is required' })}>
            <option value="">Select Department</option>
            {departments?.map((d) => (
              <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
            ))}
          </Select>

          <Input label="Designation" placeholder="e.g. Assistant Professor" error={errors.designation?.message} {...register('designation')} />
          <Input label="Phone" error={errors.phone?.message} {...register('phone')} />

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">{editing ? 'Save Changes' : 'Add Faculty'}</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={!!subjectsModalFaculty}
        onClose={() => setSubjectsModalFaculty(null)}
        title={`Subjects — ${subjectsModalFaculty?.user_details?.name || ''}`}
      >
        {liveSubjectsModalFaculty && (
          <div className="space-y-5">
            <div className="space-y-2">
              {(liveSubjectsModalFaculty.assigned_subjects_details || []).length === 0 && (
                <p className="text-sm text-ink-soft">No subjects assigned yet.</p>
              )}
              {(liveSubjectsModalFaculty.assigned_subjects_details || []).map((fs) => (
                <div key={fs.id} className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-cream-soft/60">
                  <div>
                    <p className="text-sm font-medium text-ink">{fs.subject_details?.name} ({fs.subject_details?.code})</p>
                    <p className="text-xs text-ink-soft">{fs.academic_year}</p>
                  </div>
                  <button onClick={() => handleUnassignSubject(fs.id)} className="text-ink-soft hover:text-danger transition-colors" title="Unassign">
                    <FiX size={16} />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={handleAssignSubject} className="space-y-3 pt-4 border-t border-border">
              <Select label="Assign a subject" value={assignSubjectId} onChange={(e) => setAssignSubjectId(e.target.value)}>
                <option value="">Select subject…</option>
                {subjects?.map((s) => (
                  <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
                ))}
              </Select>
              <Input label="Academic year" value={assignYear} onChange={(e) => setAssignYear(e.target.value)} placeholder="2026-27" />
              <Button type="submit" disabled={assigning || !assignSubjectId} className="w-full">
                {assigning ? 'Assigning…' : 'Assign Subject'}
              </Button>
            </form>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  )
}
