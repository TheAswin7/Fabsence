import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { useAuth } from './AuthContext'
import * as notificationService from '../services/notificationService'

const NotificationContext = createContext()

const POLL_INTERVAL_MS = 60_000

export function NotificationProvider({ children }) {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState([])

  const refresh = useCallback(async () => {
    if (!user) return
    try {
      const data = await notificationService.listNotifications()
      setNotifications(data)
    } catch {
      // Silently ignore — the notification bell just won't update this cycle.
    }
  }, [user])

  useEffect(() => {
    if (!user) {
      setNotifications([])
      return
    }
    refresh()
    const interval = setInterval(refresh, POLL_INTERVAL_MS)
    return () => clearInterval(interval)
  }, [user, refresh])

  const unreadCount = notifications.filter((n) => !n.is_read).length

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, refresh }}>
      {children}
    </NotificationContext.Provider>
  )
}

export const useNotifications = () => useContext(NotificationContext)
