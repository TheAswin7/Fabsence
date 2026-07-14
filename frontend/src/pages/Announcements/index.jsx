import { useState } from 'react'
import { FiBell, FiPlus, FiSend, FiCheck } from 'react-icons/fi'
import toast from 'react-hot-toast'
import DashboardLayout from '../../layouts/DashboardLayout'
import Card from '../../components/Card'
import Button from '../../components/Button'
import Modal from '../../components/Modal'
import Input from '../../components/Input'
import Textarea from '../../components/Textarea'
import Select from '../../components/Select'
import Table from '../../components/Table'
import { useApi } from '../../hooks/useApi'
import * as notificationService from '../../services/notificationService'
import * as studentService from '../../services/studentService'
import * as facultyService from '../../services/facultyService'
import { getErrorMessage } from '../../utils/errors'

export default function Announcements() {
  const { data: notifications, loading, reload } = useApi(notificationService.listNotifications)
  const { data: students }  = useApi(studentService.listStudents)
  const { data: faculty }   = useApi(facultyService.listFaculty)

  const [composeOpen, setComposeOpen] = useState(false)
  const [title, setTitle]     = useState('')
  const [message, setMessage] = useState('')
  const [target, setTarget]   = useState('all')  // 'all' | 'students' | 'faculty'
  const [sending, setSending] = useState(false)

  const handleSend = async (e) => {
    e.preventDefault()
    if (!title.trim()) { toast.error('Title is required'); return }

    // Build recipient list based on target
    let recipientIds = []
    if (target === 'all' || target === 'students') {
      recipientIds.push(...(students || []).map(s => s.user_details?.id).filter(Boolean))
    }
    if (target === 'all' || target === 'faculty') {
      recipientIds.push(...(faculty || []).map(f => f.user_details?.id).filter(Boolean))
    }

    if (recipientIds.length === 0) {
      toast.error('No recipients found for the selected target.')
      return
    }

    setSending(true)
    try {
      // Batch create one notification per recipient
      await Promise.all(
        recipientIds.map(userId =>
          notificationService.createNotification({
            user: userId,
            title: title.trim(),
            message: message.trim(),
          })
        )
      )
      toast.success(`Announcement sent to ${recipientIds.length} recipients.`)
      setComposeOpen(false)
      setTitle('')
      setMessage('')
      setTarget('all')
      reload()
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not send announcement.'))
    } finally {
      setSending(false)
    }
  }

  const handleMarkRead = async (id) => {
    try {
      await notificationService.markAsRead(id)
      reload()
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update notification.'))
    }
  }

  return (
    <DashboardLayout title="Announcements">
      <Card
        title={`Announcements${notifications ? ` (${notifications.length})` : ''}`}
        icon={FiBell}
        action={
          <Button onClick={() => setComposeOpen(true)}>
            <FiPlus size={16} /> New Announcement
          </Button>
        }
      >
        {/* How this works notice */}
        <div className="mb-4 rounded-xl bg-blue/5 border border-blue/15 px-4 py-3 text-xs text-ink-soft">
          Announcements are delivered as notifications to all members of the selected group.
          Recipients can see them in their notification bell and on their dashboard.
        </div>

        <Table
          loading={loading}
          empty={!notifications || notifications.length === 0}
          emptyMessage="No announcements yet — create your first one."
        >
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-ink-soft border-b border-border">
                <th className="py-3 font-medium">Title</th>
                <th className="py-3 font-medium">Message</th>
                <th className="py-3 font-medium">Date</th>
                <th className="py-3 font-medium text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {(notifications || []).map((n) => (
                <tr key={n.id} className="border-b border-border last:border-0 hover:bg-cream-soft/50 transition-colors">
                  <td className="py-3 font-medium text-ink">{n.title}</td>
                  <td className="py-3 text-ink-soft max-w-xs truncate">{n.message || '—'}</td>
                  <td className="py-3 text-ink-soft text-xs">{new Date(n.created_at).toLocaleDateString()}</td>
                  <td className="py-3 text-right">
                    {n.is_read ? (
                      <span className="inline-flex items-center gap-1 text-xs text-success">
                        <FiCheck size={12} /> Read
                      </span>
                    ) : (
                      <button
                        onClick={() => handleMarkRead(n.id)}
                        className="text-xs text-blue hover:underline"
                      >
                        Mark read
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Table>
      </Card>

      {/* Compose modal */}
      <Modal open={composeOpen} onClose={() => setComposeOpen(false)} title="New Announcement" size="md">
        <form onSubmit={handleSend} className="space-y-4">
          <Input
            label="Title"
            placeholder="e.g. Holiday Schedule Update"
            value={title}
            onChange={e => setTitle(e.target.value)}
          />
          <Textarea
            label="Message (optional)"
            rows={4}
            placeholder="Additional details about this announcement…"
            value={message}
            onChange={e => setMessage(e.target.value)}
          />
          <Select label="Send to" value={target} onChange={e => setTarget(e.target.value)}>
            <option value="all">All (Students + Faculty)</option>
            <option value="students">Students only</option>
            <option value="faculty">Faculty only</option>
          </Select>

          <div className="rounded-xl bg-cream-soft border border-border p-3 text-xs text-ink-soft space-y-1">
            <p>Recipients: approx.{' '}
              <strong>
                {target === 'all'
                  ? ((students?.length ?? 0) + (faculty?.length ?? 0))
                  : target === 'students'
                  ? (students?.length ?? 0)
                  : (faculty?.length ?? 0)}
              </strong>{' '}
              {target === 'faculty' ? 'faculty members' : target === 'students' ? 'students' : 'members'}
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-2 border-t border-border">
            <Button type="button" variant="secondary" onClick={() => setComposeOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={sending || !title.trim()}>
              <FiSend size={15} /> {sending ? 'Sending…' : 'Send Announcement'}
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  )
}
