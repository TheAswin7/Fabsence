import { FiLogOut, FiBell, FiSun, FiMoon } from 'react-icons/fi'
import { useAuth } from '../../hooks/useAuth'
import { useNavigate } from 'react-router-dom'
import { useTheme } from '../../context/ThemeContext'
import { useNotifications } from '../../context/NotificationContext'
import { getRoleTheme } from '../../utils/roleTheme'

export default function Navbar({ title }) {
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const { unreadCount } = useNotifications()
  const navigate = useNavigate()
  const role = user?.role?.toLowerCase()
  const roleTheme = getRoleTheme(role)
  const RoleIcon = roleTheme.icon

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <header className="flex items-center justify-between px-6 md:px-8 py-4 bg-surface/80 backdrop-blur-md border-b border-border sticky top-0 z-10">
      <h1 className="text-lg font-heading font-semibold text-ink">{title}</h1>

      <div className="flex items-center gap-4">
        <button
          onClick={toggleTheme}
          className="text-ink-soft hover:text-ink transition"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <FiSun size={20} /> : <FiMoon size={20} />}
        </button>

        <button
          onClick={() => navigate(`/${role}/notifications`)}
          className="text-ink-soft hover:text-ink transition relative"
          aria-label="Notifications"
        >
          <FiBell size={20} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-danger rounded-full" />
          )}
        </button>

        <div className="flex items-center gap-3 pl-4 border-l border-border">
          <div className="relative shrink-0">
            <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${roleTheme.gradient} text-white flex items-center justify-center text-sm font-semibold shadow-sm`}>
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="absolute -bottom-1 -right-1 w-[18px] h-[18px] rounded-full bg-surface flex items-center justify-center ring-2 ring-surface">
              <RoleIcon className={roleTheme.text} size={9} />
            </div>
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-medium text-ink leading-tight">{user?.name}</p>
            <span className={`inline-flex items-center gap-1 mt-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide ${roleTheme.bg} ${roleTheme.text}`}>
              <RoleIcon size={9} />
              {roleTheme.label}
            </span>
          </div>
          <button onClick={handleLogout} className="text-ink-soft hover:text-danger transition ml-2">
            <FiLogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  )
}
