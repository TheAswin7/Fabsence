import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import toast from 'react-hot-toast'
import Login from '../index'
import { useAuth } from '../../../hooks/useAuth'

vi.mock('../../../hooks/useAuth')
vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}))

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={<div>Admin Home</div>} />
      </Routes>
    </MemoryRouter>
  )
}

describe('Login', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('rejects a malformed email before calling login', async () => {
    const login = vi.fn()
    useAuth.mockReturnValue({ login })
    renderPage()

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'not-an-email' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'whatever' } })
    fireEvent.click(screen.getByRole('button', { name: /log in/i }))

    expect(await screen.findByText('Enter a valid email')).toBeInTheDocument()
    expect(login).not.toHaveBeenCalled()
  })

  it('logs in and navigates to the role-based dashboard', async () => {
    const login = vi.fn().mockResolvedValue({ name: 'Admin User', role: 'ADMIN' })
    useAuth.mockReturnValue({ login })
    renderPage()

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'admin@example.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'Admin@123' } })
    fireEvent.click(screen.getByRole('button', { name: /log in/i }))

    expect(await screen.findByText('Admin Home')).toBeInTheDocument()
  })

  it('shows "no account" for the NO_ACCOUNT error code', async () => {
    const login = vi.fn().mockRejectedValue({
      response: { status: 401, data: { data: { code: 'NO_ACCOUNT' } } },
    })
    useAuth.mockReturnValue({ login })
    renderPage()

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'nobody@example.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'whatever123' } })
    fireEvent.click(screen.getByRole('button', { name: /log in/i }))

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('No account found with that email'))
  })

  it('shows "incorrect password" for the WRONG_PASSWORD error code', async () => {
    const login = vi.fn().mockRejectedValue({
      response: { status: 401, data: { data: { code: 'WRONG_PASSWORD' } } },
    })
    useAuth.mockReturnValue({ login })
    renderPage()

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'admin@example.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'wrongpassword' } })
    fireEvent.click(screen.getByRole('button', { name: /log in/i }))

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Incorrect password'))
  })

  it('links to the forgot-password page', () => {
    useAuth.mockReturnValue({ login: vi.fn() })
    renderPage()
    expect(screen.getByRole('link', { name: /forgot password/i })).toHaveAttribute('href', '/forgot-password')
  })
})
