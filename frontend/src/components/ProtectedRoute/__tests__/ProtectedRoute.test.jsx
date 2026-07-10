import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import ProtectedRoute from '../index'
import { useAuth } from '../../../hooks/useAuth'

vi.mock('../../../hooks/useAuth')

function renderAt(allowedRoles) {
  return render(
    <MemoryRouter initialEntries={['/dashboard']}>
      <Routes>
        <Route path="/login" element={<div>Login Page</div>} />
        <Route path="/admin" element={<div>Admin Home</div>} />
        <Route path="/student" element={<div>Student Home</div>} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={allowedRoles}>
              <div>Protected Content</div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </MemoryRouter>
  )
}

describe('ProtectedRoute', () => {
  it('shows a loader while auth is resolving', () => {
    useAuth.mockReturnValue({ user: null, loading: true })
    const { container } = renderAt(['admin'])
    expect(container.querySelector('.animate-spin')).toBeTruthy()
  })

  it('redirects to /login when there is no user', () => {
    useAuth.mockReturnValue({ user: null, loading: false })
    renderAt(['admin'])
    expect(screen.getByText('Login Page')).toBeInTheDocument()
  })

  it('redirects a student away from an admin-only route', () => {
    useAuth.mockReturnValue({ user: { role: 'STUDENT' }, loading: false })
    renderAt(['admin'])
    expect(screen.getByText('Student Home')).toBeInTheDocument()
  })

  it('renders children for an allowed role', () => {
    useAuth.mockReturnValue({ user: { role: 'ADMIN' }, loading: false })
    renderAt(['admin'])
    expect(screen.getByText('Protected Content')).toBeInTheDocument()
  })
})
