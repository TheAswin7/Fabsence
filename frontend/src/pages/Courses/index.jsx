import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { FiPlus, FiEdit2, FiTrash2, FiBookOpen, FiExternalLink } from 'react-icons/fi'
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
import * as courseService from '../../services/courseService'
import * as departmentService from '../../services/departmentService'
import toast from 'react-hot-toast'

export default function Courses() {
  const navigate = useNavigate()
  const { data: courses, loading, error, reload } = useApi(courseService.listCourses)
  const { data: departments } = useApi(departmentService.listDepartments)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const openAdd = () => {
    setEditing(null)
    reset({ code: '', name: '', department: '', duration_years: 4, total_semesters: 8 })
    setModalOpen(true)
  }

  const openEdit = (c, e) => {
    e.stopPropagation()
    setEditing(c)
    reset({
      code: c.code,
      name: c.name,
      department: c.department || '',
      duration_years: c.duration_years,
      total_semesters: c.total_semesters,
    })
    setModalOpen(true)
  }

  const onSubmit = async (formData) => {
    const payload = {
      ...formData,
      duration_years: parseInt(formData.duration_years),
      total_semesters: parseInt(formData.total_semesters),
    }
    try {
      if (editing) {
        await courseService.updateCourse(editing.id, payload)
        toast.success('Course updated successfully')
      } else {
        await courseService.createCourse(payload)
        toast.success('Course added successfully')
      }
      setModalOpen(false)
      reload()
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not save course.'))
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await courseService.deleteCourse(deleteTarget.id)
      toast.success('Course removed')
      reload()
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete course.'))
    } finally {
      setDeleteTarget(null)
    }
  }

  return (
    <DashboardLayout title="Courses">
      <Card
        title={`Courses${courses ? ` (${courses.length})` : ''}`}
        icon={FiBookOpen}
        action={<Button onClick={openAdd}><FiPlus size={16} /> Add Course</Button>}
      >
        <Table loading={loading} error={error} empty={courses && courses.length === 0} emptyMessage="No courses yet — add the first one.">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-ink-soft border-b border-border">
                <th className="py-3 font-medium">Code</th>
                <th className="py-3 font-medium">Name</th>
                <th className="py-3 font-medium">Department</th>
                <th className="py-3 font-medium">Duration</th>
                <th className="py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses?.map((c) => (
                <tr
                  key={c.id}
                  onClick={() => navigate(`/admin/courses/${c.id}`)}
                  className="border-b border-border last:border-0 hover:bg-cream-soft/50 transition-colors cursor-pointer"
                >
                  <td className="py-3 text-ink font-mono">{c.code}</td>
                  <td className="py-3 text-ink font-medium flex items-center gap-1.5">
                    {c.name}
                    <FiExternalLink size={12} className="text-ink-soft/60" />
                  </td>
                  <td className="py-3 text-ink-soft">{c.department_details?.name || 'N/A'}</td>
                  <td className="py-3 text-ink-soft">{c.duration_years} yrs / {c.total_semesters} sem</td>
                  <td className="py-3">
                    <div className="flex items-center justify-end gap-3 text-ink-soft">
                      <button
                        className="hover:text-ink transition-colors"
                        onClick={(e) => openEdit(c, e)}
                        aria-label="Edit"
                      >
                        <FiEdit2 size={16} />
                      </button>
                      <button
                        className="hover:text-danger transition-colors"
                        onClick={(e) => { e.stopPropagation(); setDeleteTarget(c) }}
                        aria-label="Delete"
                      >
                        <FiTrash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Table>
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Course' : 'Add Course'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Code" error={errors.code?.message} {...register('code', { required: 'Code is required' })} />
          <Input label="Name" error={errors.name?.message} {...register('name', { required: 'Name is required' })} />
          <Select label="Department" error={errors.department?.message} {...register('department', { required: 'Department is required' })}>
            <option value="">Select Department</option>
            {departments?.map((d) => <option key={d.id} value={d.id}>{d.name} ({d.code})</option>)}
          </Select>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Duration (years)" type="number" min={1} error={errors.duration_years?.message} {...register('duration_years', { required: true, min: 1 })} />
            <Input label="Total Semesters" type="number" min={1} error={errors.total_semesters?.message} {...register('total_semesters', { required: true, min: 1 })} />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">{editing ? 'Save Changes' : 'Add Course'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Course"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This cannot be undone.`}
        confirmLabel="Delete"
        variant="danger"
      />
    </DashboardLayout>
  )
}
