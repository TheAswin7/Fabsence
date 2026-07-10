import { describe, it, expect } from 'vitest'
import {
  isAdmin, isFaculty, isStudent,
  canManageAcademics, canMarkAttendance, canViewReports,
  homePathFor,
} from '../permissions'

describe('permissions', () => {
  const admin = { role: 'ADMIN' }
  const faculty = { role: 'FACULTY' }
  const student = { role: 'STUDENT' }

  it('identifies roles case-insensitively', () => {
    expect(isAdmin(admin)).toBe(true)
    expect(isAdmin({ role: 'admin' })).toBe(true)
    expect(isFaculty(faculty)).toBe(true)
    expect(isStudent(student)).toBe(true)
  })

  it('returns false for null/undefined user', () => {
    expect(isAdmin(null)).toBe(false)
    expect(isFaculty(undefined)).toBe(false)
  })

  it('only admins can manage academics', () => {
    expect(canManageAcademics(admin)).toBe(true)
    expect(canManageAcademics(faculty)).toBe(false)
    expect(canManageAcademics(student)).toBe(false)
  })

  it('only faculty can mark attendance', () => {
    expect(canMarkAttendance(faculty)).toBe(true)
    expect(canMarkAttendance(admin)).toBe(false)
  })

  it('admins and faculty can view reports, students cannot', () => {
    expect(canViewReports(admin)).toBe(true)
    expect(canViewReports(faculty)).toBe(true)
    expect(canViewReports(student)).toBe(false)
  })

  it('resolves each role to its dashboard path', () => {
    expect(homePathFor(admin)).toBe('/admin')
    expect(homePathFor(faculty)).toBe('/faculty')
    expect(homePathFor(student)).toBe('/student')
    expect(homePathFor(null)).toBe('/login')
  })
})
