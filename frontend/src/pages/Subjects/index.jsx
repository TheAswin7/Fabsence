import { useState, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { FiPlus, FiEdit2, FiTrash2, FiLayers, FiSearch, FiFilter, FiList, FiGrid, FiBook } from 'react-icons/fi'
import { getErrorMessage } from '../../utils/errors'
import DashboardLayout from '../../layouts/DashboardLayout'
import Card from '../../components/Card'
import Button from '../../components/Button'
import Modal from '../../components/Modal'
import Input from '../../components/Input'
import Select from '../../components/Select'
import Table from '../../components/Table'
import { useApi } from '../../hooks/useApi'
import * as subjectService from '../../services/subjectService'
import * as departmentService from '../../services/departmentService'
import * as courseService from '../../services/courseService'
import toast from 'react-hot-toast'

export default function Subjects() {
  const { data: subjects, loading, error, reload } = useApi(subjectService.listSubjects)
  const { data: departments } = useApi(departmentService.listDepartments)
  const { data: courses } = useApi(courseService.listCourses)

  const [searchTerm, setSearchTerm] = useState('')
  const [selectedDeptFilter, setSelectedDeptFilter] = useState('all')
  const [selectedSemFilter, setSelectedSemFilter] = useState('all')
  const [viewMode, setViewMode] = useState('table') // 'table' or 'grouped'

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const openAdd = () => {
    setEditing(null)
    reset({
      code: '',
      name: '',
      department: '',
      semester: 1,
    })
    setModalOpen(true)
  }

  const openEdit = (s) => {
    setEditing(s)
    reset({
      code: s.code,
      name: s.name,
      department: s.department || s.department_details?.id || '',
      semester: s.semester || 1,
    })
    setModalOpen(true)
  }

  const onSubmit = async (formData) => {
    const payload = {
      ...formData,
      department: formData.department,
      semester: parseInt(formData.semester, 10),
    }

    // Fallback: If backend requires course, attach department's course or first available course
    const dept = departments?.find((d) => String(d.id) === String(formData.department))
    if (dept && (dept.course || dept.course_details?.id)) {
      payload.course = dept.course || dept.course_details?.id
    } else if (courses && courses.length > 0) {
      payload.course = courses[0].id
    }

    try {
      if (editing) {
        await subjectService.updateSubject(editing.id, payload)
        toast.success('Subject updated successfully')
      } else {
        await subjectService.createSubject(payload)
        toast.success('Subject added successfully')
      }
      setModalOpen(false)
      reload()
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not save subject.'))
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this subject?')) return
    try {
      await subjectService.deleteSubject(id)
      toast.success('Subject removed')
      reload()
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete subject.'))
    }
  }

  // Helpers to resolve department name
  const getDepartmentName = (s) => {
    if (s.department_details?.name) return s.department_details.name
    if (s.department) {
      const match = departments?.find((d) => String(d.id) === String(s.department))
      if (match) return match.name
    }
    if (s.course_details?.department_details?.name) return s.course_details.department_details.name
    return 'N/A'
  }

  const getDepartmentId = (s) => {
    if (s.department) return String(s.department)
    if (s.department_details?.id) return String(s.department_details.id)
    return ''
  }

  const filteredSubjects = useMemo(() => {
    if (!subjects) return []
    return subjects.filter((s) => {
      // Search term filter
      const term = searchTerm.toLowerCase().trim()
      const deptName = getDepartmentName(s).toLowerCase()
      const matchesSearch =
        !term ||
        s.code?.toLowerCase().includes(term) ||
        s.name?.toLowerCase().includes(term) ||
        deptName.includes(term)

      // Department filter
      const deptId = getDepartmentId(s)
      const matchesDept =
        selectedDeptFilter === 'all' || deptId === String(selectedDeptFilter)

      // Semester filter
      const matchesSem =
        selectedSemFilter === 'all' || String(s.semester) === String(selectedSemFilter)

      return matchesSearch && matchesDept && matchesSem
    })
  }, [subjects, departments, searchTerm, selectedDeptFilter, selectedSemFilter])

  // Group subjects by Semester for interactive semester view
  const semesterGroupedSubjects = useMemo(() => {
    const grouped = {}
    filteredSubjects.forEach((s) => {
      const sem = s.semester || 1
      if (!grouped[sem]) grouped[sem] = []
      grouped[sem].push(s)
    })
    return Object.keys(grouped)
      .sort((a, b) => Number(a) - Number(b))
      .map((sem) => ({
        semester: sem,
        subjects: grouped[sem],
      }))
  }, [filteredSubjects])

  return (
    <DashboardLayout title="Subjects">
      <Card
        title={`Subjects${subjects ? ` (${filteredSubjects.length})` : ''}`}
        icon={FiLayers}
        action={
          <Button onClick={openAdd}>
            <FiPlus size={16} /> Add Subject
          </Button>
        }
      >
        {/* Top Controls: Search, Filters & View Toggle */}
        <div className="space-y-3 mb-5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-6">
              <Input
                icon={FiSearch}
                placeholder="Search subjects by code, name or department..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="md:col-span-3">
              <Select
                value={selectedDeptFilter}
                onChange={(e) => setSelectedDeptFilter(e.target.value)}
              >
                <option value="all">All Departments</option>
                {departments?.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.code})
                  </option>
                ))}
              </Select>
            </div>
            <div className="md:col-span-3 flex items-center gap-2">
              <div className="flex-1">
                <Select
                  value={selectedSemFilter}
                  onChange={(e) => setSelectedSemFilter(e.target.value)}
                >
                  <option value="all">All Semesters</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                    <option key={sem} value={sem}>
                      Semester {sem}
                    </option>
                  ))}
                </Select>
              </div>

              {/* View Switcher */}
              <div className="flex items-center bg-cream-soft rounded-xl p-1 border border-border">
                <button
                  onClick={() => setViewMode('table')}
                  className={`p-2 rounded-lg transition-colors ${
                    viewMode === 'table'
                      ? 'bg-surface text-ink shadow-sm'
                      : 'text-ink-soft hover:text-ink'
                  }`}
                  title="Table View"
                >
                  <FiList size={16} />
                </button>
                <button
                  onClick={() => setViewMode('grouped')}
                  className={`p-2 rounded-lg transition-colors ${
                    viewMode === 'grouped'
                      ? 'bg-surface text-ink shadow-sm'
                      : 'text-ink-soft hover:text-ink'
                  }`}
                  title="Grouped Semester View"
                >
                  <FiGrid size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Content View */}
        {viewMode === 'table' ? (
          <Table
            loading={loading}
            error={error}
            empty={filteredSubjects.length === 0}
            emptyMessage={
              searchTerm || selectedDeptFilter !== 'all' || selectedSemFilter !== 'all'
                ? 'No subjects match your filters.'
                : 'No subjects yet — add the first one.'
            }
          >
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-ink-soft border-b border-border">
                  <th className="py-3 font-medium">Code</th>
                  <th className="py-3 font-medium">Name</th>
                  <th className="py-3 font-medium">Department</th>
                  <th className="py-3 font-medium">Semester</th>
                  <th className="py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSubjects.map((s) => (
                  <tr
                    key={s.id}
                    className="border-b border-border last:border-0 hover:bg-cream-soft/50 transition-colors"
                  >
                    <td className="py-3 text-ink font-mono font-semibold">{s.code}</td>
                    <td className="py-3 text-ink font-medium">{s.name}</td>
                    <td className="py-3 text-ink-soft">{getDepartmentName(s)}</td>
                    <td className="py-3">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-cream-soft text-ink-soft border border-border">
                        Sem {s.semester}
                      </span>
                    </td>
                    <td className="py-3">
                      <div className="flex items-center justify-end gap-3 text-ink-soft">
                        <button
                          className="hover:text-ink transition-colors"
                          onClick={() => openEdit(s)}
                          title="Edit subject"
                        >
                          <FiEdit2 size={16} />
                        </button>
                        <button
                          className="hover:text-danger transition-colors"
                          onClick={() => handleDelete(s.id)}
                          title="Delete subject"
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
        ) : (
          /* Interactive Grouped Semester View */
          <div className="space-y-6">
            {filteredSubjects.length === 0 ? (
              <div className="text-center py-10 text-ink-soft bg-cream-soft/30 rounded-xl border border-border">
                <FiBook size={36} className="mx-auto mb-2 opacity-40" />
                <p className="text-sm font-medium">No subjects found for selected criteria.</p>
              </div>
            ) : (
              semesterGroupedSubjects.map(({ semester, subjects: semSubjects }) => (
                <div key={semester} className="rounded-xl border border-border overflow-hidden bg-surface">
                  <div className="px-4 py-3 bg-cream-soft/70 border-b border-border flex items-center justify-between">
                    <h3 className="font-semibold text-ink text-sm flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-blue"></span>
                      Semester {semester}
                    </h3>
                    <span className="text-xs text-ink-soft font-medium bg-surface px-2.5 py-1 rounded-md border border-border">
                      {semSubjects.length} {semSubjects.length === 1 ? 'Subject' : 'Subjects'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 p-4">
                    {semSubjects.map((sub) => (
                      <div
                        key={sub.id}
                        className="p-3.5 rounded-xl border border-border bg-surface hover:border-blue/40 hover:shadow-sm transition-all flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="font-mono text-xs font-bold text-blue bg-blue/10 px-2 py-0.5 rounded">
                              {sub.code}
                            </span>
                            <span className="text-xs text-ink-soft/80 truncate max-w-[120px]">
                              {getDepartmentName(sub)}
                            </span>
                          </div>
                          <h4 className="font-medium text-ink text-sm leading-snug">{sub.name}</h4>
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-3 mt-3 border-t border-border/60 text-ink-soft">
                          <button
                            onClick={() => openEdit(sub)}
                            className="p-1 hover:text-ink transition-colors"
                            title="Edit"
                          >
                            <FiEdit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleDelete(sub.id)}
                            className="p-1 hover:text-danger transition-colors"
                            title="Delete"
                          >
                            <FiTrash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </Card>

      {/* Add / Edit Subject Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Subject' : 'Add Subject'}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Subject Code"
            placeholder="e.g. CS101, EC202"
            error={errors.code?.message}
            {...register('code', { required: 'Subject code is required' })}
          />
          <Input
            label="Subject Name"
            placeholder="e.g. Data Structures & Algorithms"
            error={errors.name?.message}
            {...register('name', { required: 'Subject name is required' })}
          />

          <Select
            label="Department"
            error={errors.department?.message}
            {...register('department', { required: 'Department is required' })}
          >
            <option value="">Select Department</option>
            {departments?.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.code})
              </option>
            ))}
          </Select>

          <Input
            label="Semester"
            type="number"
            min={1}
            max={12}
            error={errors.semester?.message}
            {...register('semester', { required: 'Semester is required', min: 1 })}
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editing ? 'Save Changes' : 'Add Subject'}</Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  )
}