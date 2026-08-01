import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import LogoutModal from '../index'

describe('LogoutModal', () => {
  it('does not render when isOpen is false', () => {
    render(<LogoutModal isOpen={false} onClose={vi.fn()} onConfirm={vi.fn()} />)
    expect(screen.queryByText('Log Out')).toBeNull()
    expect(screen.queryByText('Are you sure you want to log out?')).toBeNull()
  })

  it('renders confirmation message and buttons when isOpen is true', () => {
    render(<LogoutModal isOpen={true} onClose={vi.fn()} onConfirm={vi.fn()} />)
    expect(screen.getByText('Log Out')).toBeDefined()
    expect(screen.getByText('Are you sure you want to log out?')).toBeDefined()
    expect(screen.getByText('Cancel')).toBeDefined()
    expect(screen.getByText('Logout')).toBeDefined()
  })

  it('calls onClose when Cancel is clicked', () => {
    const handleClose = vi.fn()
    render(<LogoutModal isOpen={true} onClose={handleClose} onConfirm={vi.fn()} />)
    fireEvent.click(screen.getByText('Cancel'))
    expect(handleClose).toHaveBeenCalledTimes(1)
  })

  it('calls onConfirm when Logout is clicked', () => {
    const handleConfirm = vi.fn()
    render(<LogoutModal isOpen={true} onClose={vi.fn()} onConfirm={handleConfirm} />)
    fireEvent.click(screen.getByText('Logout'))
    expect(handleConfirm).toHaveBeenCalledTimes(1)
  })
})
