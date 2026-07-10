import DashboardLayout from '../../layouts/DashboardLayout'
import Card from '../../components/Card'
import Table from '../../components/Table'
import { useApi } from '../../hooks/useApi'
import * as notificationService from '../../services/notificationService'
import toast from 'react-hot-toast'
import { FiBell, FiCheck } from 'react-icons/fi'

export default function Notifications() {
  const { data: notifications, loading, error, reload } = useApi(notificationService.listNotifications)

  const handleMarkRead = async (id) => {
    try {
      await notificationService.markAsRead(id)
      reload()
    } catch (err) {
      toast.error('Failed to mark notification as read.')
    }
  }

  return (
    <DashboardLayout title="Notifications">
      <Card title="System Announcements">
        <Table
          loading={loading}
          error={error}
          empty={(notifications || []).length === 0}
          emptyMessage="No notifications yet."
        >
          <div className="space-y-3">
            {(notifications || []).map(n => (
              <div
                key={n.id}
                className={`flex items-start justify-between gap-4 px-4 py-3 rounded-xl border ${
                  n.is_read ? 'border-border bg-transparent' : 'border-blue/20 bg-blue/5'
                }`}
              >
                <div className="flex items-start gap-3">
                  <FiBell size={18} className={`mt-0.5 shrink-0 ${n.is_read ? 'text-ink-soft' : 'text-blue'}`} />
                  <div>
                    <p className="text-sm font-medium text-ink">{n.title}</p>
                    <p className="text-sm text-ink-soft mt-0.5">{n.message}</p>
                    <p className="text-xs text-ink-soft mt-1">{new Date(n.created_at).toLocaleString()}</p>
                  </div>
                </div>
                {!n.is_read && (
                  <button
                    onClick={() => handleMarkRead(n.id)}
                    className="shrink-0 flex items-center gap-1 text-xs font-medium text-blue hover:underline"
                  >
                    <FiCheck size={14} /> Mark read
                  </button>
                )}
              </div>
            ))}
          </div>
        </Table>
      </Card>
    </DashboardLayout>
  )
}
