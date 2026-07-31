import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { FiPlus, FiEdit2, FiTrash2, FiGrid, FiSearch } from 'react-icons/fi'
import { getErrorMessage } from '../../utils/errors'
import DashboardLayout from '../../layouts/DashboardLayout'
import Card from '../../components/Card'
import Button from '../../components/Button'
import Modal from '../../components/Modal'
import Input from '../../components/Input'
import Table from '../../components/Table'
import { useApi } from '../../hooks/useApi'
import * as departmentService from '../../services/departmentService'
import toast from 'react-hot-toast'

export default function Departments() {
  const { data: departments, loading, error, reload } = useApi(departmentService.listDepartments)
  const [searchQuery, setSearchQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const filteredDepartments = departments?.filter((d) => {
    const query = searchQuery.toLowerCase()
    return (
      d.code?.toLowerCase().includes(query) ||
      d.name?.toLowerCase().includes(query)
    )
  })

  const openAdd = () => { setEditing(null); reset({ code: '', name: '' }); setModalOpen(true) }
  const openEdit = (d) => { setEditing(d); reset(d); setModalOpen(true) }

  const onSubmit = async (formData) => {
    try {
      if (editing) {
        await departmentService.updateDepartment(editing.id, formData)
        toast.success('Department updated')
      } else {
        await departmentService.createDepartment(formData)
        toast.success('Department added')
      }
      setModalOpen(false)
      reload()
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not save department.'))
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this department?')) return
    try {
      await departmentService.deleteDepartment(id)
      toast.success('Department removed')
      reload()
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete department.'))
    }
  }

  return (
    <DashboardLayout title="Departments">
      <Card
        title={`Departments${departments ? ` (${departments.length})` : ''}`}
        icon={FiGrid}
        action={<Button onClick={openAdd}><FiPlus size={16} /> Add Department</Button>}
      >
        <div className="mb-4">
          <Input
            icon={FiSearch}
            placeholder="Search departments by name or code..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Table 
          loading={loading} 
          error={error} 
          empty={filteredDepartments && filteredDepartments.length === 0} 
          emptyMessage={searchQuery ? "No matching departments found." : "No departments yet — add the first one."}
        >
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-ink-soft border-b border-border">
                <th className="py-2 pr-4 font-medium">Code</th>
                <th className="py-2 pr-4 font-medium">Name</th>
                <th className="py-2 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDepartments?.map((d) => (
                <tr key={d.id} className="border-b border-border last:border-0 hover:bg-cream-soft/50 transition-colors">
                  <td className="py-3 pr-4 text-ink-soft">{d.code}</td>
                  <td className="py-3 pr-4 text-ink font-medium">{d.name}</td>
                  <td className="py-3">
                    <div className="flex items-center justify-end gap-3 text-ink-soft">
                      <button className="hover:text-ink transition-colors" onClick={() => openEdit(d)}><FiEdit2 size={16} /></button>
                      <button className="hover:text-danger transition-colors" onClick={() => handleDelete(d.id)}><FiTrash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Table>
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Department' : 'Add Department'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Code" error={errors.code?.message} {...register('code', { required: 'Code is required' })} />
          <Input label="Name" error={errors.name?.message} {...register('name', { required: 'Name is required' })} />
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">{editing ? 'Save Changes' : 'Add Department'}</Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  )
}