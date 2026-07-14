import { NavLink } from 'react-router-dom'
import {
  FiHome, FiUsers, FiUserCheck, FiGrid, FiLayers, FiCalendar,
  FiBarChart2, FiBell, FiSettings, FiUser, FiBookOpen, FiMail
} from 'react-icons/fi'
import { useAuth } from '../../hooks/useAuth'
import { getRoleTheme } from '../../utils/roleTheme'

const navByRole = {
  admin: [
    { to: '/admin', label: 'Dashboard', icon: FiHome, end: true },
    { to: '/admin/students', label: 'Students', icon: FiUsers },
    { to: '/admin/faculty', label: 'Faculty', icon: FiUserCheck },
    { to: '/admin/departments', label: 'Departments', icon: FiGrid },
    { to: '/admin/courses', label: 'Courses', icon: FiBookOpen },
    { to: '/admin/subjects', label: 'Subjects', icon: FiLayers },
    { to: '/admin/reports', label: 'Reports', icon: FiBarChart2 },
    { to: '/admin/messages', label: 'Messages', icon: FiMail },
    { to: '/admin/notifications', label: 'Notifications', icon: FiBell },
    { to: '/admin/announcements', label: 'Announcements', icon: FiBell },
    { to: '/admin/settings', label: 'Settings', icon: FiSettings },
  ],
  faculty: [
    { to: '/faculty', label: 'Dashboard', icon: FiHome, end: true },
    { to: '/faculty/attendance', label: 'Attendance', icon: FiCalendar },
    { to: '/faculty/reports', label: 'Reports', icon: FiBarChart2 },
    { to: '/faculty/messages', label: 'Messages', icon: FiMail },
    { to: '/faculty/notifications', label: 'Notifications', icon: FiBell },
  ],
  student: [
    { to: '/student', label: 'Dashboard', icon: FiHome, end: true },
    { to: '/student/attendance', label: 'My Attendance', icon: FiCalendar },
    { to: '/student/messages', label: 'Messages', icon: FiMail },
    { to: '/student/notifications', label: 'Notifications', icon: FiBell },
  ],
}

export default function Sidebar() {
  const { user } = useAuth()
  const role = user?.role?.toLowerCase()
  const items = navByRole[role] || []
  const org = user?.organization_details
  const orgName = org?.name || 'Fabsence'
  const brandColor = org?.brand_primary_color || null
  const roleTheme = getRoleTheme(role)
  const RoleIcon = roleTheme.icon

  return (
    <aside className="hidden md:flex md:flex-col w-64 bg-surface border-r border-border h-screen sticky top-0 px-4 py-6">
      <div className="px-2 mb-5 flex items-center gap-2.5">
        {org?.logo ? (
          <img src={org.logo} alt={orgName} className="w-8 h-8 rounded-lg object-cover" />
        ) : (
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center bg-gradient-to-br from-blue to-blue-light"
            style={brandColor ? { background: brandColor } : undefined}
          >
            <span className="text-white font-heading font-bold text-sm">{orgName[0]?.toUpperCase()}</span>
          </div>
        )}
        <span className="text-lg font-heading font-semibold text-ink truncate">{orgName}</span>
      </div>

      <div className={`mx-2 mb-6 flex items-center gap-2 px-3 py-2 rounded-xl ${roleTheme.bg}`}>
        <RoleIcon className={roleTheme.text} size={14} />
        <span className={`text-xs font-semibold uppercase tracking-wide ${roleTheme.text}`}>{roleTheme.label} Portal</span>
      </div>

      <nav className="flex-1 space-y-1">
        {items.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? `bg-gradient-to-r ${roleTheme.gradient} text-white shadow-md shadow-blue/20 translate-x-0.5`
                  : 'text-ink-soft hover:bg-cream-soft hover:text-ink hover:translate-x-0.5'
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <NavLink
        to={`/${role}/profile`}
        className={({ isActive }) =>
          `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
            isActive ? `${roleTheme.bg} ${roleTheme.text}` : 'text-ink-soft hover:bg-cream-soft hover:text-ink'
          }`
        }
      >
        <FiUser size={18} />
        Profile
      </NavLink>
    </aside>
  )
}
