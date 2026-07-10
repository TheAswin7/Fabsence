import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, Link } from 'react-router-dom'
import { FiUser, FiMail, FiLock, FiHome } from 'react-icons/fi'
import { useAuth } from '../../hooks/useAuth'
import Input from '../../components/Input'
import Button from '../../components/Button'
import toast from 'react-hot-toast'

export default function Signup() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm()

  const onSubmit = async ({ organizationName, name, email, password }) => {
    setLoading(true)
    try {
      const user = await signup({ organizationName, name, email, password })
      toast.success(`Welcome, ${user.name}! Your organization is ready.`)
      navigate(`/${user.role.toLowerCase()}`)
    } catch (err) {
      const message = err.response?.data?.data?.errors
      if (message) {
        const firstError = Object.values(message)[0]
        toast.error(Array.isArray(firstError) ? firstError[0] : String(firstError))
      } else {
        toast.error('Could not create your organization. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-cream">
      <div className="w-full max-w-md bg-surface border border-border rounded-3xl shadow-xl p-8 md:p-10">
        <h1 className="text-2xl font-heading font-semibold text-ink mb-1">Create your organization</h1>
        <p className="text-ink-soft text-sm mb-8">
          Sets up a new college/institution and makes you its first admin.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Input
            label="Organization Name"
            icon={FiHome}
            placeholder="Your college or institution"
            error={errors.organizationName?.message}
            {...register('organizationName', { required: 'Organization name is required' })}
          />
          <Input
            label="Your Full Name"
            icon={FiUser}
            placeholder="Your name"
            error={errors.name?.message}
            {...register('name', { required: 'Name is required' })}
          />
          <Input
            label="Email"
            type="email"
            icon={FiMail}
            placeholder="you@college.edu"
            error={errors.email?.message}
            {...register('email', {
              required: 'Email is required',
              pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
            })}
          />
          <Input
            label="Password"
            type="password"
            icon={FiLock}
            placeholder="••••••••"
            error={errors.password?.message}
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 6, message: 'At least 6 characters' },
            })}
          />
          <Button type="submit" disabled={loading} className="w-full !py-3.5">
            {loading ? 'Creating...' : 'Create Organization'}
          </Button>
        </form>

        <p className="text-center text-sm text-ink-soft mt-6">
          Already have an account? <Link to="/login" className="text-blue font-medium">Log in</Link>
        </p>
      </div>
    </div>
  )
}
