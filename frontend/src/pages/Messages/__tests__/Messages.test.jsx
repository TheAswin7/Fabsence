import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Messages from '../index'
import { useAuth } from '../../../hooks/useAuth'
import { useTheme } from '../../../context/ThemeContext'
import { useNotifications } from '../../../context/NotificationContext'
import * as messageService from '../../../services/messageService'

vi.mock('../../../hooks/useAuth')
vi.mock('../../../context/ThemeContext')
vi.mock('../../../context/NotificationContext')
vi.mock('../../../services/messageService')
vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}))

const STUDENT = { id: 'student-1', name: 'Alex Student', role: 'STUDENT' }
const FACULTY = { id: 'faculty-1', name: 'Dr. Roberts', role: 'FACULTY' }

const CONVERSATION = [
  { id: 'm1', body: 'Can I get an attendance correction?', is_read: true, created_at: '2026-01-01T10:00:00Z', sender_details: STUDENT, recipient_details: FACULTY, flag_count: 0 },
  { id: 'm2', body: 'Sure, come by office hours.', is_read: false, created_at: '2026-01-01T11:00:00Z', sender_details: FACULTY, recipient_details: STUDENT, flag_count: 0 },
]

function renderAs(user) {
  useAuth.mockReturnValue({ user })
  useTheme.mockReturnValue({ theme: 'light', toggleTheme: vi.fn() })
  useNotifications.mockReturnValue({ unreadCount: 0 })
  return render(
    <MemoryRouter>
      <Messages />
    </MemoryRouter>
  )
}

describe('Messages', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    messageService.listMessages.mockResolvedValue(CONVERSATION)
    messageService.listRecipients.mockResolvedValue([
      { id: 'faculty-1', name: 'Dr. Roberts', role: 'FACULTY', department: 'CS' },
    ])
    messageService.markMessageRead.mockResolvedValue({})
  })

  it('student sees a New Message button, faculty does not', async () => {
    renderAs(STUDENT)
    await waitFor(() => expect(screen.getByText('Dr. Roberts')).toBeInTheDocument())
    expect(screen.getByRole('button', { name: /new message/i })).toBeInTheDocument()
  })

  it('faculty does not see a compose button', async () => {
    renderAs(FACULTY)
    await waitFor(() => expect(screen.getByText('Alex Student')).toBeInTheDocument())
    expect(screen.queryByRole('button', { name: /new message/i })).not.toBeInTheDocument()
  })

  it('groups sent and received messages into one conversation per counterpart', async () => {
    renderAs(STUDENT)
    await waitFor(() => expect(screen.getAllByText('Dr. Roberts')).toHaveLength(1))
  })

  it('student can compose and send a new message', async () => {
    messageService.sendMessage.mockResolvedValue({ id: 'm3' })
    renderAs(STUDENT)
    await waitFor(() => expect(screen.getByText('Dr. Roberts')).toBeInTheDocument())

    fireEvent.click(screen.getByRole('button', { name: /new message/i }))
    fireEvent.change(screen.getByLabelText('Send to'), { target: { value: 'faculty-1' } })
    fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'Hello there' } })
    fireEvent.click(screen.getByRole('button', { name: /^send$/i }))

    await waitFor(() => expect(messageService.sendMessage).toHaveBeenCalledWith({
      recipient: 'faculty-1', body: 'Hello there',
    }))
  })

  it('faculty can flag a message sent by a student', async () => {
    messageService.flagMessage.mockResolvedValue({ flagCount: 1, blocked: false })
    vi.spyOn(window, 'prompt').mockReturnValue('spam')
    renderAs(FACULTY)
    await waitFor(() => expect(screen.getByText('Alex Student')).toBeInTheDocument())

    fireEvent.click(screen.getByText('Alex Student'))
    const flagButtons = await screen.findAllByTitle('Report this message')
    fireEvent.click(flagButtons[0])

    await waitFor(() => expect(messageService.flagMessage).toHaveBeenCalledWith('m1', 'spam'))
  })
})
