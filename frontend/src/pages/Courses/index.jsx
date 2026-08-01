import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { FiPlus, FiEdit2, FiTrash2, FiBookOpen, FiSearch } from 'react-icons/fi'
import { getErrorMessage } from '../../utils/errors'
import DashboardLayout from '../../layouts/DashboardLayout'
import Card from '../../components/Card'
import Button from '../../components/Button'
import Modal from '../../components/Modal'
import Input from '../../components/Input'
import Select from '../../components/Select'
import Table from '../../components/Table'
import { useApi } from '../../hooks/useApi'
import * as courseService from '../../services/courseService'
import * as departmentService from '../../services/departmentService'
import toast from 'react-hot-toast'

export default function Courses() {
  const { data: courses, loading, error, reload } = useApi(courseService.listCourses)
  const { data: departments } = useApi(departmentService.listDepartments)

  const [searchQuery, setSearchQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const filteredCourses = courses?.filter((c) => {
    const query = searchQuery.toLowerCase()
    return (
      c.code?.toLowerCase().includes(query) ||
      c.name?.toLowerCase().includes(query) ||
      (c.department_details?.name || '').toLowerCase().includes(query)
    )
  })

  const openAdd = () => {
    setEditing(null)
    reset({ code: '', name: '', department: '', duration_years: 4, total_semesters: 8 })
    setModalOpen(true)
  }

  const openEdit = (c) => {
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

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this course?')) return
    try {
      await courseService.deleteCourse(id)
      toast.success('Course removed')
      reload()
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete course.'))
    }
  }

  return (
    <DashboardLayout title="Courses">
      <Card
        title={`Courses${courses ? ` (${courses.length})` : ''}`}
        icon={FiBookOpen}
        action={
          <Button onClick={openAdd} className="hidden md:inline-flex">
            <FiPlus size={16} /> Add Course
          </Button>
        }
      >
        <div className="mb-4">
          <Input
            icon={FiSearch}
            placeholder="Search courses by name, code, or department..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Table 
          loading={loading} 
          error={error} 
          empty={filteredCourses && filteredCourses.length === 0} 
          emptyMessage={searchQuery ? "No matching courses found." : "No courses yet — add the first one."}
        >
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-ink-soft border-b border-border">
                <th className="py-3 pr-4 font-medium whitespace-nowrap">Code</th>
                <th className="py-3 pr-4 font-medium min-w-[140px]">Name</th>
                <th className="py-3 pr-4 font-medium min-w-[130px]">Department</th>
                <th className="py-3 pr-4 font-medium whitespace-nowrap">Duration</th>
                <th className="py-3 font-medium text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCourses?.map((c) => (
                <tr key={c.id} className="border-b border-border last:border-0 hover:bg-cream-soft/50 transition-colors">
                  <td className="py-3 pr-4 text-ink font-mono text-xs sm:text-sm whitespace-nowrap">{c.code}</td>
                  <td className="py-3 pr-4 text-ink font-medium break-words">{c.name}</td>
                  <td className="py-3 pr-4 text-ink-soft break-words">{c.department_details?.name || 'N/A'}</td>
                  <td className="py-3 pr-4 text-ink-soft whitespace-nowrap">{c.duration_years} yrs / {c.total_semesters} sem</td>
                  <td className="py-3 whitespace-nowrap">
                    <div className="flex items-center justify-end gap-3 text-ink-soft">
                      <button className="p-1.5 hover:text-ink transition-colors" title="Edit" onClick={() => openEdit(c)}><FiEdit2 size={16} /></button>
                      <button className="p-1.5 hover:text-danger transition-colors" title="Delete" onClick={() => handleDelete(c.id)}><FiTrash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Table>
      </Card>

      {/* Compact Floating '+' Button on Mobile Only */}
      <button
        onClick={openAdd}
        className="md:hidden fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-gradient-to-r from-blue to-blue-dark text-white flex items-center justify-center shadow-2xl shadow-blue/40 hover:scale-105 active:scale-95 transition-all"
        title="Add Course"
        aria-label="Add Course"
      >
        <FiPlus size={24} />
      </button>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Course' : 'Add Course'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Code" error={errors.code?.message} {...register('code', { required: 'Code is required' })} />
          <Input label="Name" error={errors.name?.message} {...register('name', { required: 'Name is required' })} />

          <Select label="Department" error={errors.department?.message} {...register('department', { required: 'Department is required' })}>
            <option value="">Select Department</option>
            {departments?.map((d) => (
              <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
            ))}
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
    </DashboardLayout>
  )
}
