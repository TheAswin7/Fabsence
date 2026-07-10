import { FaUserShield, FaChalkboardTeacher, FaUserGraduate } from 'react-icons/fa'

// Gives every role a distinct identity (icon + accent color) that's used
// consistently across Navbar, Sidebar, and the Dashboard so it's always
// visually obvious which kind of account is logged in.
export const ROLE_THEME = {
  admin: {
    label: 'Administrator',
    icon: FaUserShield,
    gradient: 'from-blue to-blue-light',
    text: 'text-blue',
    bg: 'bg-blue/10',
    ring: 'ring-blue/30',
  },
  faculty: {
    label: 'Faculty',
    icon: FaChalkboardTeacher,
    gradient: 'from-violet to-violet-light',
    text: 'text-violet',
    bg: 'bg-violet/10',
    ring: 'ring-violet/30',
  },
  student: {
    label: 'Student',
    icon: FaUserGraduate,
    gradient: 'from-emerald to-emerald-light',
    text: 'text-emerald',
    bg: 'bg-emerald/10',
    ring: 'ring-emerald/30',
  },
}

export function getRoleTheme(role) {
  return ROLE_THEME[role?.toLowerCase()] || ROLE_THEME.admin
}
