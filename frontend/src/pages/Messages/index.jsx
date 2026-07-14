import { useMemo, useState } from 'react'
import { FiMail, FiSend, FiFlag, FiPlus, FiAlertTriangle } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { useAuth } from '../../hooks/useAuth'
import DashboardLayout from '../../layouts/DashboardLayout'
import Card from '../../components/Card'
import Button from '../../components/Button'
import Modal from '../../components/Modal'
import ConfirmDialog from '../../components/ConfirmDialog'
import Select from '../../components/Select'
import Textarea from '../../components/Textarea'
import { useApi } from '../../hooks/useApi'
import * as messageService from '../../services/messageService'
import { getErrorMessage } from '../../utils/errors'

// Groups a flat sent+received message list into one thread per "other party".
function groupIntoConversations(messages, myId) {
  const byPartner = new Map()
  for (const msg of messages) {
    const isMine = msg.sender_details?.id === myId
    const partner = isMine ? msg.recipient_details : msg.sender_details
    if (!partner) continue
    if (!byPartner.has(partner.id)) {
      byPartner.set(partner.id, { partner, messages: [] })
    }
    byPartner.get(partner.id).messages.push(msg)
  }
  return [...byPartner.values()].sort((a, b) => {
    const aLast = a.messages[a.messages.length - 1]?.created_at || ''
    const bLast = b.messages[b.messages.length - 1]?.created_at || ''
    return bLast.localeCompare(aLast)
  })
}

export default function Messages() {
  const { user } = useAuth()
  const role = user?.role?.toLowerCase()
  const isStudent = role === 'student'
  const isFaculty = role === 'faculty'
  const isAdmin   = role === 'admin'

  // Students and faculty can compose; admins can compose to faculty
  const canCompose = isStudent || isFaculty || isAdmin

  const { data: messages, loading, reload } = useApi(messageService.listMessages, [], { pollMs: 30000 })
  const { data: allRecipients } = useApi(
    canCompose ? messageService.listRecipients : () => Promise.resolve([]),
    [canCompose]
  )

  // Role-based recipient filtering:
  //   student → all (admin + faculty)
  //   faculty → admin only
  //   admin   → faculty only
  const recipients = useMemo(() => {
    if (!allRecipients) return []
    if (isStudent) return allRecipients
    if (isFaculty) return allRecipients.filter(r => r.role === 'ADMIN')
    if (isAdmin)   return allRecipients.filter(r => r.role === 'FACULTY')
    return []
  }, [allRecipients, isStudent, isFaculty, isAdmin])

  const [composeOpen, setComposeOpen]       = useState(false)
  const [activePartnerId, setActivePartnerId] = useState(null)
  const [replyBody, setReplyBody]           = useState('')
  const [sending, setSending]               = useState(false)
  // Flag dialog state
  const [flagTarget, setFlagTarget]         = useState(null)  // message object

  const conversations = useMemo(
    () => groupIntoConversations(messages || [], user?.id),
    [messages, user?.id]
  )
  const activeConversation = conversations.find(c => c.partner.id === activePartnerId)

  const handleSend = async ({ recipientId, body }) => {
    if (!body?.trim()) return false
    setSending(true)
    try {
      await messageService.sendMessage({ recipient: recipientId, body: body.trim() })
      toast.success('Message sent')
      reload()
      return true
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not send message.'))
      return false
    } finally {
      setSending(false)
    }
  }

  const handleReply = async () => {
    if (!activeConversation) return
    const ok = await handleSend({ recipientId: activeConversation.partner.id, body: replyBody })
    if (ok) setReplyBody('')
  }

  const handleFlagConfirm = async (reason) => {
    if (!flagTarget) return
    try {
      const result = await messageService.flagMessage(flagTarget.id, reason || '')
      toast[result.blocked ? 'error' : 'success'](
        result.blocked
          ? 'Message flagged — this student has reached 3 flags and has been blocked.'
          : `Message flagged (${result.flagCount}/3).`
      )
      reload()
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not flag message.'))
    } finally {
      setFlagTarget(null)
    }
  }

  const openConversation = async (conversation) => {
    setActivePartnerId(conversation.partner.id)
    const unread = conversation.messages.filter(m => !m.is_read && m.recipient_details?.id === user?.id)
    for (const m of unread) messageService.markMessageRead(m.id).catch(() => {})
    if (unread.length) reload()
  }

  // Role-aware empty state
  const emptyMessage = isStudent
    ? 'No messages yet — start a conversation with a faculty member or admin.'
    : isFaculty
    ? 'No messages yet — you can compose a message to an admin.'
    : 'No messages from students or faculty yet.'

  return (
    <DashboardLayout title="Messages">
      <Card
        title="Messages"
        icon={FiMail}
        action={canCompose && (
          <Button onClick={() => setComposeOpen(true)}><FiPlus size={16} /> New Message</Button>
        )}
      >
        {loading && <p className="text-sm text-ink-soft py-8 text-center">Loading messages…</p>}
        {!loading && conversations.length === 0 && (
          <p className="text-sm text-ink-soft py-8 text-center">{emptyMessage}</p>
        )}
        <div className="space-y-2">
          {conversations.map((c) => {
            const last = c.messages[c.messages.length - 1]
            const unreadCount = c.messages.filter(m => !m.is_read && m.recipient_details?.id === user?.id).length
            return (
              <button
                key={c.partner.id}
                onClick={() => openConversation(c)}
                className="w-full text-left flex items-center justify-between gap-4 px-4 py-3 rounded-xl border border-border hover:bg-cream-soft/50 transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink flex items-center gap-2">
                    {c.partner.name}
                    <span className="text-[10px] font-bold uppercase tracking-wide text-ink-soft">
                      {c.partner.role}
                    </span>
                  </p>
                  <p className="text-xs text-ink-soft truncate max-w-md">{last?.body}</p>
                </div>
                {unreadCount > 0 && (
                  <span className="shrink-0 w-5 h-5 rounded-full bg-blue text-white text-[11px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </Card>

      {/* Active conversation modal */}
      <Modal open={!!activeConversation} onClose={() => setActivePartnerId(null)} title={activeConversation?.partner.name} size="md">
        {activeConversation && (
          <div className="flex flex-col gap-4">
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {activeConversation.messages.map((m) => {
                const isMine = m.sender_details?.id === user?.id
                const isStudentSender = m.sender_details?.role === 'STUDENT'
                return (
                  <div key={m.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${isMine ? 'bg-blue text-white' : 'bg-cream-soft text-ink'}`}>
                      <p className="text-sm whitespace-pre-wrap">{m.body}</p>
                      <div className={`flex items-center justify-between gap-3 mt-1.5 text-[10px] ${isMine ? 'text-white/70' : 'text-ink-soft'}`}>
                        <span>{new Date(m.created_at).toLocaleString()}</span>
                        {/* Admins can flag student messages */}
                        {isAdmin && !isMine && isStudentSender && (
                          <button
                            onClick={() => setFlagTarget(m)}
                            className="flex items-center gap-1 hover:text-danger transition-colors"
                            title="Report this message"
                          >
                            <FiFlag size={11} />
                            {m.flag_count > 0 && <span>{m.flag_count}/3</span>}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="flex gap-2 pt-3 border-t border-border">
              <div className="flex-1">
                <Textarea
                  rows={2}
                  placeholder="Type a reply…"
                  value={replyBody}
                  onChange={(e) => setReplyBody(e.target.value)}
                />
              </div>
              <Button onClick={handleReply} disabled={sending || !replyBody.trim()}>
                <FiSend size={16} />
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Compose modal — visible to student, faculty, admin */}
      {canCompose && (
        <ComposeModal
          open={composeOpen}
          onClose={() => setComposeOpen(false)}
          recipients={recipients}
          sending={sending}
          isStudent={isStudent}
          onSend={async (payload) => {
            const ok = await handleSend(payload)
            if (ok) setComposeOpen(false)
          }}
        />
      )}

      {/* Flag dialog — replaces window.prompt */}
      <ConfirmDialog
        open={!!flagTarget}
        onClose={() => setFlagTarget(null)}
        onConfirm={handleFlagConfirm}
        title="Report Message"
        message="This message will be flagged for review. Three flags result in the student being blocked."
        confirmLabel="Report"
        variant="danger"
        withInput
        inputLabel="Reason (optional)"
        inputPlaceholder="e.g. Inappropriate language"
      />
    </DashboardLayout>
  )
}

function ComposeModal({ open, onClose, recipients, sending, isStudent, onSend }) {
  const [recipientId, setRecipientId] = useState('')
  const [body, setBody] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!recipientId || !body.trim()) return
    await onSend({ recipientId, body })
    setRecipientId('')
    setBody('')
  }

  return (
    <Modal open={open} onClose={onClose} title="New Message">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Select label="Send to" value={recipientId} onChange={(e) => setRecipientId(e.target.value)}>
          <option value="">Select recipient…</option>
          {recipients.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name} — {r.role === 'ADMIN' ? 'Admin' : `Faculty${r.department ? ` (${r.department})` : ''}`}
            </option>
          ))}
        </Select>
        <Textarea label="Message" rows={5} placeholder="What would you like to say?" value={body} onChange={(e) => setBody(e.target.value)} />
        {isStudent && (
          <div className="flex items-start gap-2 text-xs text-ink-soft bg-warning/10 border border-warning/20 rounded-lg px-3 py-2">
            <FiAlertTriangle className="text-warning shrink-0 mt-0.5" size={14} />
            Be respectful — messages can be reported, and repeated inappropriate messages will get your account blocked.
          </div>
        )}
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={sending || !recipientId || !body.trim()}>
            {sending ? 'Sending…' : 'Send Message'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
