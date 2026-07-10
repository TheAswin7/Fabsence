import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { homePathFor } from '../../utils/permissions'
import Button from '../../components/Button'

export default function NotFound() {
  const { user } = useAuth()

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-cream text-center p-6">
      <h1 className="text-6xl font-heading font-bold text-blue mb-2">404</h1>
      <p className="text-ink-soft mb-6">This page doesn't exist.</p>
      <Link to={user ? homePathFor(user) : '/'}>
        <Button>Go back home</Button>
      </Link>
    </div>
  )
}
