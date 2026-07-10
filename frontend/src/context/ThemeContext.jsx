import { createContext, useContext, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

const ThemeContext = createContext()

function getInitialTheme() {
  const stored = localStorage.getItem('theme')
  if (stored === 'light' || stored === 'dark') return stored
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

// The marketing/auth pages (landing, login, signup, forgot-password) are
// designed light-only — hardcoded white/glassmorphism backgrounds with no
// dark variant. They still use the semantic text-ink/etc tokens though, so
// if .dark ends up on <html> while one of these is showing (very easy: it
// defaults to the OS's prefers-color-scheme, so any visitor on a dark
// system gets it on their very first, pre-login page load), that text
// flips to a near-white color over an unchanged white background —
// unreadable. Dark mode is an authenticated-dashboard preference, not a
// marketing-site one, so these routes are pinned to light regardless of
// the stored/OS preference.
const ALWAYS_LIGHT_PATHS = ['/', '/login', '/signup', '/forgot-password']

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme)
  const location = useLocation()
  const forcedLight = ALWAYS_LIGHT_PATHS.includes(location.pathname)
  const effectiveTheme = forcedLight ? 'light' : theme

  useEffect(() => {
    document.documentElement.classList.toggle('dark', effectiveTheme === 'dark')
  }, [effectiveTheme])

  useEffect(() => {
    localStorage.setItem('theme', theme)
  }, [theme])

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))

  return (
    <ThemeContext.Provider value={{ theme: effectiveTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => useContext(ThemeContext)
