import { useState, useEffect } from 'react'
import DashboardLayout from '../../layouts/DashboardLayout'
import Card from '../../components/Card'
import Input from '../../components/Input'
import Button from '../../components/Button'
import Loader from '../../components/Loader'
import { useApi } from '../../hooks/useApi'
import * as organizationService from '../../services/organizationService'
import toast from 'react-hot-toast'
import { FiSave } from 'react-icons/fi'

export default function Settings() {
  const { data: org, loading, reload } = useApi(organizationService.getMyOrganization)
  const [form, setForm] = useState({ name: '', logo: '', brand_primary_color: '#4F46E5' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (org) {
      setForm({
        name: org.name || '',
        logo: org.logo || '',
        brand_primary_color: org.brand_primary_color || '#4F46E5',
      })
    }
  }, [org])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await organizationService.updateOrganization(org.id, form)
      toast.success('Organization settings updated.')
      reload()
    } catch (err) {
      toast.error('Failed to update settings.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <DashboardLayout title="Organization Settings">
      <div className="max-w-xl">
        <Card title="Branding">
          {loading ? (
            <div className="flex justify-center py-12"><Loader /></div>
          ) : (
            <form onSubmit={handleSave} className="space-y-4">
              <Input
                label="Organization Name"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                required
              />
              <Input
                label="Logo URL"
                placeholder="https://..."
                value={form.logo}
                onChange={e => setForm(f => ({ ...f, logo: e.target.value }))}
              />
              <div>
                <label className="block text-sm font-medium text-ink mb-1.5">Brand Color</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={form.brand_primary_color}
                    onChange={e => setForm(f => ({ ...f, brand_primary_color: e.target.value }))}
                    className="w-12 h-12 rounded-lg border border-border cursor-pointer"
                  />
                  <div className="flex-1">
                    <Input
                      value={form.brand_primary_color}
                      onChange={e => setForm(f => ({ ...f, brand_primary_color: e.target.value }))}
                    />
                  </div>
                </div>
              </div>
              <p className="text-xs text-ink-soft">Slug: <span className="font-mono">{org?.slug}</span> (used in your organization's URLs, not editable)</p>
              <Button type="submit" disabled={saving} className="w-full">
                <FiSave size={16} /> {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </form>
          )}
        </Card>
      </div>
    </DashboardLayout>
  )
}
