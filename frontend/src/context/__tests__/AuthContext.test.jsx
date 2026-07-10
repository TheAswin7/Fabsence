import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, act } from '@testing-library/react'
import { AuthProvider } from '../AuthContext'
import { useAuth } from '../../hooks/useAuth'
import * as authService from '../../services/authService'

vi.mock('../../services/authService')

function Probe() {
  const { user, loading, login, logout } = useAuth()
  return (
    <div>
      <span data-testid="loading">{String(loading)}</span>
      <span data-testid="user">{user ? user.name : 'none'}</span>
      <button onClick={() => login('a@example.com', 'pw')}>login</button>
      <button onClick={() => logout()}>logout</button>
    </div>
  )
}

describe('AuthContext', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  it('starts with no user and not loading when there is no stored token', async () => {
    render(<AuthProvider><Probe /></AuthProvider>)
    await waitFor(() => expect(screen.getByTestId('loading').textContent).toBe('false'))
    expect(screen.getByTestId('user').textContent).toBe('none')
  })

  it('resolves the cached user via fetchMe when a token is stored', async () => {
    localStorage.setItem('access', 'token123')
    authService.fetchMe.mockResolvedValue({ name: 'Cached User' })

    render(<AuthProvider><Probe /></AuthProvider>)

    await waitFor(() => expect(screen.getByTestId('user').textContent).toBe('Cached User'))
  })

  it('login() sets the user from authService.login', async () => {
    authService.login.mockResolvedValue({ name: 'Logged In User' })
    render(<AuthProvider><Probe /></AuthProvider>)
    await waitFor(() => expect(screen.getByTestId('loading').textContent).toBe('false'))

    await act(async () => {
      screen.getByText('login').click()
    })

    expect(screen.getByTestId('user').textContent).toBe('Logged In User')
  })

  it('logout() clears the user', async () => {
    authService.login.mockResolvedValue({ name: 'Logged In User' })
    authService.logout.mockResolvedValue(undefined)
    render(<AuthProvider><Probe /></AuthProvider>)
    await waitFor(() => expect(screen.getByTestId('loading').textContent).toBe('false'))

    await act(async () => { screen.getByText('login').click() })
    expect(screen.getByTestId('user').textContent).toBe('Logged In User')

    await act(async () => { screen.getByText('logout').click() })
    expect(screen.getByTestId('user').textContent).toBe('none')
  })
})
