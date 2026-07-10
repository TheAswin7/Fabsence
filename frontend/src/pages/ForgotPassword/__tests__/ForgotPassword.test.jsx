import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import ForgotPassword from '../index'
import * as authService from '../../../services/authService'

vi.mock('../../../services/authService')
vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}))

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/forgot-password']}>
      <Routes>
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/login" element={<div>Login Page</div>} />
      </Routes>
    </MemoryRouter>
  )
}

async function advanceToVerifyStep() {
  authService.requestPasswordReset.mockResolvedValue({ message: 'sent' })
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'user@example.com' } })
  fireEvent.click(screen.getByRole('button', { name: /send reset code/i }))
  await screen.findByText(/check your email/i)
}

async function advanceToResetStep() {
  await advanceToVerifyStep()
  authService.verifyResetOtp.mockResolvedValue({ message: 'Code verified' })
  fireEvent.change(screen.getByLabelText('Reset code'), { target: { value: '123456' } })
  fireEvent.click(screen.getByRole('button', { name: /verify code/i }))
  await screen.findByText(/set a new password/i)
}

describe('ForgotPassword', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('rejects an invalid email before calling the API', async () => {
    renderPage()
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'not-an-email' } })
    fireEvent.click(screen.getByRole('button', { name: /send reset code/i }))

    expect(await screen.findByText('Enter a valid email')).toBeInTheDocument()
    expect(authService.requestPasswordReset).not.toHaveBeenCalled()
  })

  it('requests a reset code then moves to the verify-code step', async () => {
    renderPage()
    await advanceToVerifyStep()

    expect(authService.requestPasswordReset).toHaveBeenCalledWith('user@example.com')
    expect(screen.getByLabelText('Reset code')).toBeInTheDocument()
    expect(screen.queryByLabelText('New password')).not.toBeInTheDocument()
  })

  it('rejects an invalid code and stays on the verify step', async () => {
    renderPage()
    await advanceToVerifyStep()
    authService.verifyResetOtp.mockRejectedValue({ response: { data: { message: 'Invalid or expired code' } } })

    fireEvent.change(screen.getByLabelText('Reset code'), { target: { value: '000000' } })
    fireEvent.click(screen.getByRole('button', { name: /verify code/i }))

    await waitFor(() => expect(authService.verifyResetOtp).toHaveBeenCalledWith({ email: 'user@example.com', otp: '000000' }))
    expect(screen.getByLabelText('Reset code')).toBeInTheDocument()
    expect(authService.resetPassword).not.toHaveBeenCalled()
  })

  it('only reveals the new-password step after the code verifies', async () => {
    renderPage()
    await advanceToResetStep()

    expect(screen.getByLabelText('New password')).toBeInTheDocument()
    expect(screen.queryByLabelText('Reset code')).not.toBeInTheDocument()
  })

  it('rejects mismatched passwords on the reset step', async () => {
    renderPage()
    await advanceToResetStep()

    fireEvent.change(screen.getByLabelText('New password'), { target: { value: 'NewPassword123' } })
    fireEvent.change(screen.getByLabelText('Confirm new password'), { target: { value: 'Different123' } })
    fireEvent.click(screen.getByRole('button', { name: /reset password/i }))

    expect(await screen.findByText('Passwords do not match')).toBeInTheDocument()
    expect(authService.resetPassword).not.toHaveBeenCalled()
  })

  it('resets the password with a verified code and navigates to login', async () => {
    renderPage()
    await advanceToResetStep()
    authService.resetPassword.mockResolvedValue({ message: 'Password reset successfully' })

    fireEvent.change(screen.getByLabelText('New password'), { target: { value: 'NewPassword123' } })
    fireEvent.change(screen.getByLabelText('Confirm new password'), { target: { value: 'NewPassword123' } })
    fireEvent.click(screen.getByRole('button', { name: /reset password/i }))

    await waitFor(() => expect(authService.resetPassword).toHaveBeenCalledWith({
      email: 'user@example.com', otp: '123456', newPassword: 'NewPassword123',
    }))
    expect(await screen.findByText('Login Page')).toBeInTheDocument()
  })
})
