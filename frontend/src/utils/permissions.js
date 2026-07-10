import { ROLES } from './constants'

const roleOf = (user) => user?.role?.toUpperCase()

export const isAdmin = (user) => roleOf(user) === ROLES.ADMIN
export const isFaculty = (user) => roleOf(user) === ROLES.FACULTY
export const isStudent = (user) => roleOf(user) === ROLES.STUDENT

// Departments/Courses/Subjects/Faculty records — admin-only management
export const canManageAcademics = (user) => isAdmin(user)

// Creating attendance sessions
export const canMarkAttendance = (user) => isFaculty(user)

// Report generation/export
export const canViewReports = (user) => isAdmin(user) || isFaculty(user)

// Organization branding/settings
export const canManageOrgSettings = (user) => isAdmin(user)

export const homePathFor = (user) => {
  const role = roleOf(user)?.toLowerCase()
  return role ? `/${role}` : '/login'
}
