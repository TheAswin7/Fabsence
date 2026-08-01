import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  FiLogOut, FiBell, FiSun, FiMoon, FiMenu, FiX,
  FiHome, FiUsers, FiUserCheck, FiGrid, FiLayers, FiCalendar,
  FiBarChart2, FiSettings, FiUser, FiBookOpen, FiMail
} from 'react-icons/fi'
import { AnimatePresence, motion } from 'framer-motion'
import { useAuth } from '../../hooks/useAuth'
import { useTheme } from '../../context/ThemeContext'
import { useNotifications } from '../../context/NotificationContext'
import { getRoleTheme } from '../../utils/roleTheme'

import LogoutModal from '../LogoutModal'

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
    { to: '/admin/settings', label: 'Settings', icon: FiSettings },
    { to: '/admin/profile', label: 'Profile', icon: FiUser },
  ],
  faculty: [
    { to: '/faculty', label: 'Dashboard', icon: FiHome, end: true },
    { to: '/faculty/attendance', label: 'Attendance', icon: FiCalendar },
    { to: '/faculty/reports', label: 'Reports', icon: FiBarChart2 },
    { to: '/faculty/messages', label: 'Messages', icon: FiMail },
    { to: '/faculty/notifications', label: 'Notifications', icon: FiBell },
    { to: '/faculty/profile', label: 'Profile', icon: FiUser },
  ],
  student: [
    { to: '/student', label: 'Dashboard', icon: FiHome, end: true },
    { to: '/student/attendance', label: 'My Attendance', icon: FiCalendar },
    { to: '/student/messages', label: 'Messages', icon: FiMail },
    { to: '/student/notifications', label: 'Notifications', icon: FiBell },
    { to: '/student/profile', label: 'Profile', icon: FiUser },
  ],
}

export default function Navbar({ title }) {
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const { unreadCount } = useNotifications()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [showLogoutModal, setShowLogoutModal] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const role = user?.role?.toLowerCase()
  const roleTheme = getRoleTheme(role)
  const RoleIcon = roleTheme.icon
  const items = navByRole[role] || []

  const handleLogoutClick = () => {
    setMobileMenuOpen(false)
    setShowLogoutModal(true)
  }

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true)
    try {
      await logout()
      setShowLogoutModal(false)
      navigate('/login')
    } catch (error) {
      console.error('Logout failed:', error)
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <>
      <header className="flex items-center justify-between px-4 sm:px-6 md:px-8 py-3.5 sm:py-4 bg-surface/85 backdrop-blur-md border-b border-border sticky top-0 z-30">
        <div className="flex items-center gap-3">
          {/* Mobile Hamburger Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-ink hover:text-blue p-2 rounded-xl bg-cream-soft border border-border transition-colors"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
          </button>
          <h1 className="text-base sm:text-lg font-heading font-semibold text-ink truncate max-w-[180px] sm:max-w-none">{title}</h1>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <button
            onClick={toggleTheme}
            className="text-ink-soft hover:text-ink transition p-2 rounded-xl hover:bg-cream-soft"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <FiSun size={19} /> : <FiMoon size={19} />}
          </button>

          <button
            onClick={() => navigate(`/${role}/notifications`)}
            className="text-ink-soft hover:text-ink transition relative p-2 rounded-xl hover:bg-cream-soft"
            aria-label="Notifications"
          >
            <FiBell size={19} />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-danger rounded-full" />
            )}
          </button>

          <div className="flex items-center gap-2 sm:gap-3 pl-2 sm:pl-4 border-l border-border">
            <div className="relative shrink-0 cursor-pointer" onClick={() => navigate(`/${role}/profile`)}>
              <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br ${roleTheme.gradient} text-white flex items-center justify-center text-xs sm:text-sm font-semibold shadow-sm`}>
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <div className="absolute -bottom-1 -right-1 w-[16px] h-[16px] sm:w-[18px] sm:h-[18px] rounded-full bg-surface flex items-center justify-center ring-2 ring-surface">
                <RoleIcon className={roleTheme.text} size={9} />
              </div>
            </div>
            <div className="hidden sm:block">
              <p className="text-xs sm:text-sm font-medium text-ink leading-tight truncate max-w-[120px]">{user?.name}</p>
              <span className={`inline-flex items-center gap-1 mt-0.5 px-1.5 py-0.5 rounded-md text-[9px] font-semibold uppercase tracking-wide ${roleTheme.bg} ${roleTheme.text}`}>
                <RoleIcon size={8} />
                {roleTheme.label}
              </span>
            </div>
            <button onClick={handleLogoutClick} className="text-ink-soft hover:text-danger transition p-1.5 rounded-lg ml-1" title="Logout">
              <FiLogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Menu for Authenticated Users */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-950 z-40 md:hidden"
            />
            {/* Drawer */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 left-0 bottom-0 w-72 bg-surface border-r border-border z-50 p-5 flex flex-col md:hidden shadow-2xl overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-border">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-gradient-to-br from-blue to-blue-light">
                    <span className="text-white font-heading font-bold text-sm">F</span>
                  </div>
                  <span className="text-lg font-heading font-extrabold text-ink">Fabsence</span>
                </div>
                <button onClick={() => setMobileMenuOpen(false)} className="text-ink-soft hover:text-ink p-1 rounded-lg">
                  <FiX size={20} />
                </button>
              </div>

              <div className={`mb-5 flex items-center gap-2 px-3 py-2 rounded-xl ${roleTheme.bg}`}>
                <RoleIcon className={roleTheme.text} size={14} />
                <span className={`text-xs font-semibold uppercase tracking-wide ${roleTheme.text}`}>{roleTheme.label} Portal</span>
              </div>

              <nav className="flex-1 space-y-1.5">
                {items.map(({ to, label, icon: Icon, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                        isActive
                          ? `bg-gradient-to-r ${roleTheme.gradient} text-white shadow-md shadow-blue/20`
                          : 'text-ink-soft hover:bg-cream-soft hover:text-ink'
                      }`
                    }
                  >
                    <Icon size={18} />
                    {label}
                  </NavLink>
                ))}
              </nav>

              <div className="pt-4 border-t border-border mt-4">
                <button
                  onClick={handleLogoutClick}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-danger hover:bg-danger/10 w-full transition-colors"
                >
                  <FiLogOut size={18} />
                  Logout
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Global Logout Confirmation Modal */}
      <LogoutModal
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        onConfirm={handleConfirmLogout}
        isLoggingOut={isLoggingOut}
      />
    </>
  )
}
