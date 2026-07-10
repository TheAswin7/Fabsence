import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { FiMail, FiHash, FiLock, FiCheck } from 'react-icons/fi'
import toast from 'react-hot-toast'
import Input from '../../components/Input'
import Button from '../../components/Button'
import * as authService from '../../services/authService'

const STEPS = ['request', 'verify', 'reset']

function StepProgress({ step }) {
  const index = STEPS.indexOf(step)
  return (
    <div className="flex items-center gap-2 mb-8" aria-hidden="true">
      {STEPS.map((s, i) => (
        <div key={s} className="flex items-center gap-2 flex-1">
          <div
            className={`w-7 h-7 shrink-0 rounded-full flex items-center justify-center text-xs font-semibold transition-colors ${
              i < index ? 'bg-blue text-white' : i === index ? 'bg-blue/15 text-blue ring-2 ring-blue' : 'bg-cream-soft text-ink-soft'
            }`}
          >
            {i < index ? <FiCheck size={14} /> : i + 1}
          </div>
          {i < STEPS.length - 1 && (
            <div className={`h-0.5 flex-1 rounded transition-colors ${i < index ? 'bg-blue' : 'bg-border'}`} />
          )}
        </div>
      ))}
    </div>
  )
}

const slideVariants = {
  enter: { opacity: 0, x: 16 },
  center: { opacity: 1, x: 0, transition: { duration: 0.25, ease: 'easeOut' } },
  exit: { opacity: 0, x: -16, transition: { duration: 0.15 } },
}

export default function ForgotPassword() {
  const navigate = useNavigate()
  const [step, setStep] = useState('request')
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const { register, handleSubmit, formState: { errors }, watch } = useForm()

  const submitRequest = async ({ email: submittedEmail }) => {
    setLoading(true)
    try {
      const { message } = await authService.requestPasswordReset(submittedEmail)
      toast.success(message || 'If that email exists, a reset code was sent.')
      setEmail(submittedEmail)
      setStep('verify')
    } catch {
      toast.error('Could not reach the server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const submitVerify = async ({ otp: submittedOtp }) => {
    setLoading(true)
    try {
      await authService.verifyResetOtp({ email, otp: submittedOtp })
      setOtp(submittedOtp)
      setStep('reset')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid or expired code')
    } finally {
      setLoading(false)
    }
  }

  const submitReset = async ({ newPassword }) => {
    setLoading(true)
    try {
      await authService.resetPassword({ email, otp, newPassword })
      toast.success('Password reset — log in with your new password.')
      navigate('/login')
    } catch (err) {
      const fieldErrors = err.response?.data?.data?.errors
      if (fieldErrors) {
        const firstError = Object.values(fieldErrors)[0]
        toast.error(Array.isArray(firstError) ? firstError[0] : String(firstError))
      } else {
        toast.error(err.response?.data?.message || 'Could not reset password — the code may have expired.')
        setStep('verify')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-cream">
      <div className="w-full max-w-md bg-surface border border-border rounded-3xl shadow-xl p-8 md:p-10">
        <StepProgress step={step} />

        <AnimatePresence mode="wait">
          {step === 'request' && (
            <motion.div key="request" variants={slideVariants} initial="enter" animate="center" exit="exit">
              <h1 className="text-2xl font-heading font-semibold text-ink mb-1">Forgot password?</h1>
              <p className="text-ink-soft text-sm mb-8">
                Enter your account email and we'll send a reset code.
              </p>
              <form onSubmit={handleSubmit(submitRequest)} className="space-y-4" noValidate>
                <Input
                  label="Email"
                  type="email"
                  icon={FiMail}
                  placeholder="you@example.com"
                  error={errors.email?.message}
                  {...register('email', {
                    required: 'Email is required',
                    pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
                  })}
                />
                <Button type="submit" disabled={loading} className="w-full !py-3.5">
                  {loading ? 'Sending...' : 'Send reset code'}
                </Button>
              </form>
            </motion.div>
          )}

          {step === 'verify' && (
            <motion.div key="verify" variants={slideVariants} initial="enter" animate="center" exit="exit">
              <h1 className="text-2xl font-heading font-semibold text-ink mb-1">Check your email</h1>
              <p className="text-ink-soft text-sm mb-8">
                Enter the 6-digit code we sent to <span className="text-ink font-medium">{email}</span>.
              </p>
              <form onSubmit={handleSubmit(submitVerify)} className="space-y-4" noValidate>
                <Input
                  label="Reset code"
                  icon={FiHash}
                  placeholder="123456"
                  maxLength={6}
                  autoFocus
                  error={errors.otp?.message}
                  {...register('otp', {
                    required: 'Reset code is required',
                    pattern: { value: /^\d{6}$/, message: 'Enter the 6-digit code' },
                  })}
                />
                <Button type="submit" disabled={loading} className="w-full !py-3.5">
                  {loading ? 'Verifying...' : 'Verify code'}
                </Button>
              </form>
              <button
                type="button"
                onClick={() => setStep('request')}
                className="text-center w-full text-xs text-ink-soft mt-4 hover:text-ink transition-colors"
              >
                Didn't get a code? Send again
              </button>
            </motion.div>
          )}

          {step === 'reset' && (
            <motion.div key="reset" variants={slideVariants} initial="enter" animate="center" exit="exit">
              <h1 className="text-2xl font-heading font-semibold text-ink mb-1">Set a new password</h1>
              <p className="text-ink-soft text-sm mb-8">
                Code verified. Choose a new password for <span className="text-ink font-medium">{email}</span>.
              </p>
              <form onSubmit={handleSubmit(submitReset)} className="space-y-4" noValidate>
                <Input
                  label="New password"
                  type="password"
                  icon={FiLock}
                  placeholder="••••••••"
                  autoFocus
                  error={errors.newPassword?.message}
                  {...register('newPassword', {
                    required: 'New password is required',
                    minLength: { value: 6, message: 'At least 6 characters' },
                  })}
                />
                <Input
                  label="Confirm new password"
                  type="password"
                  icon={FiLock}
                  placeholder="••••••••"
                  error={errors.confirmPassword?.message}
                  {...register('confirmPassword', {
                    required: 'Please confirm your password',
                    validate: (value) => value === watch('newPassword') || 'Passwords do not match',
                  })}
                />
                <Button type="submit" disabled={loading} className="w-full !py-3.5">
                  {loading ? 'Resetting...' : 'Reset password'}
                </Button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        <p className="text-center text-sm text-ink-soft mt-6">
          <Link to="/login" className="text-blue font-medium">Back to log in</Link>
        </p>
      </div>
    </div>
  )
}
