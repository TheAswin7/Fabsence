import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, Link } from 'react-router-dom'
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTransform,
} from 'framer-motion'
import logo from '../../assets/images/logo.png'
import {
  FiUser,
  FiMail,
  FiLock,
  FiHome,
  FiEye,
  FiEyeOff,
  FiArrowRight,
  FiShield,
} from 'react-icons/fi'

import { useAuth } from '../../hooks/useAuth'
import Input from '../../components/Input'
import Button from '../../components/Button'
import toast from 'react-hot-toast'

const fieldVariants = {
  hidden: { opacity: 0, y: 14 },
  show: (i) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.15 + i * 0.08, duration: 0.5, ease: 'easeOut' },
  }),
}

export default function Signup() {
  const { signup } = useAuth()
  const navigate = useNavigate()

  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [spotlight, setSpotlight] = useState({ x: 50, y: 50, active: false })

  // Mouse-reactive tilt for the left-side orb
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const orbRotateX = useTransform(mouseY, [-0.5, 0.5], [10, -10])
  const orbRotateY = useTransform(mouseX, [-0.5, 0.5], [-10, 10])

  const handleOrbMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5)
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5)
  }
  const handleOrbMouseLeave = () => {
    mouseX.set(0)
    mouseY.set(0)
  }

  // Spotlight glow that follows the cursor across the signup card
  const handleCardMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    setSpotlight({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    })
  }

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm()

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
    <div className="relative h-screen overflow-hidden bg-cream">
      {/* Aurora */}
      <motion.div
        animate={{ x: [0, 60, 0], y: [0, -40, 0], scale: [1, 1.08, 1] }}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-40 -left-40 h-[550px] w-[550px] rounded-full bg-blue/15 blur-[140px]"
      />

      <motion.div
        animate={{ x: [0, -40, 0], y: [0, 60, 0], scale: [1, 1.1, 1] }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-20 right-0 h-[500px] w-[500px] rounded-full bg-blue-light/20 blur-[150px]"
      />

      <motion.div
        animate={{ opacity: [0.7, 1, 0.7], scale: [1, 1.05, 1] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-0 left-1/3 h-[350px] w-[350px] rounded-full bg-white/80 blur-[120px]"
      />

      {/* Extra ambient blob, drifts slowly across the whole page */}
      <motion.div
        animate={{
          x: ['-10%', '10%', '-10%'],
          y: ['0%', '20%', '0%'],
        }}
        transition={{ duration: 30, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-1/2 left-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue/[0.05] blur-[180px]"
      />

      {/* Grid */}
      <motion.div
        animate={{ opacity: [0.02, 0.04, 0.02] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(rgba(37,99,235,.15) 1px, transparent 1px),linear-gradient(90deg, rgba(37,99,235,.15) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      {/* Fine grain texture for depth */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.025] mix-blend-multiply"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      <div className="relative z-10 grid h-full lg:grid-cols-2">
        {/* LEFT SIDE — signup form */}
        <div className="flex items-center justify-center p-4 sm:p-8">
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            whileHover={{ y: -4 }}
            onMouseMove={handleCardMouseMove}
            onMouseLeave={() => setSpotlight((s) => ({ ...s, active: false }))}
            className="
              relative
              w-full
              max-w-lg
              rounded-[28px]
              border
              border-white/40
              bg-white/75
              p-6
              sm:p-7
              backdrop-blur-2xl
              shadow-[0_30px_100px_rgba(37,99,235,0.15)]
              transition-shadow
              duration-500
              hover:shadow-[0_35px_120px_rgba(37,99,235,0.22)]
            "
          >
            {/* Cursor-reactive spotlight */}
            <div
              className="pointer-events-none absolute inset-0 rounded-[28px] transition-opacity duration-300"
              style={{
                opacity: spotlight.active ? 1 : 0,
                background: `radial-gradient(500px circle at ${spotlight.x}px ${spotlight.y}px, rgba(37,99,235,0.10), transparent 45%)`,
              }}
            />

            {/* Gradient border glow */}
            <div
              className="pointer-events-none absolute -inset-px rounded-[28px] opacity-60"
              style={{
                background:
                  'linear-gradient(135deg, rgba(255,255,255,0.6), rgba(37,99,235,0.15), rgba(255,255,255,0.3))',
                mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                WebkitMask:
                  'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                WebkitMaskComposite: 'xor',
                maskComposite: 'exclude',
                padding: '1px',
              }}
            />

            {/* Shine */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[28px]">
              <div className="absolute -left-40 top-0 h-full w-24 rotate-12 bg-white/30 blur-2xl animate-[shine_8s_linear_infinite]" />
            </div>

            <div className="relative z-10">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="mb-5"
              >
                <p className="flex items-center gap-1.5 text-sm font-medium uppercase tracking-widest text-blue">
                  <motion.span
                    animate={{ rotate: [0, 8, -8, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <FiShield size={14} />
                  </motion.span>
                  Get Started
                </p>

                <h1 className="mt-1.5 font-heading text-3xl font-bold text-ink">
                  Create your organization
                </h1>

                <p className="mt-1.5 text-sm text-ink-soft">
                  Sets up a new college/institution and makes you its first admin.
                </p>
              </motion.div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5" noValidate>
                <motion.div
                  custom={0}
                  variants={fieldVariants}
                  initial="hidden"
                  animate="show"
                  whileFocus={{ scale: 1.01 }}
                >
                  <Input
                    label="Organization Name"
                    icon={FiHome}
                    placeholder="Your college or institution"
                    error={errors.organizationName?.message}
                    {...register('organizationName', {
                      required: 'Organization name is required',
                    })}
                  />
                </motion.div>

                <motion.div
                  custom={1}
                  variants={fieldVariants}
                  initial="hidden"
                  animate="show"
                >
                  <Input
                    label="Your Full Name"
                    icon={FiUser}
                    placeholder="Your name"
                    error={errors.name?.message}
                    {...register('name', { required: 'Name is required' })}
                  />
                </motion.div>

                <motion.div
                  custom={2}
                  variants={fieldVariants}
                  initial="hidden"
                  animate="show"
                >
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
                </motion.div>

                <motion.div
                  custom={3}
                  variants={fieldVariants}
                  initial="hidden"
                  animate="show"
                  className="relative"
                >
                  <Input
                    label="Password"
                    type={showPassword ? 'text' : 'password'}
                    icon={FiLock}
                    placeholder="••••••••"
                    error={errors.password?.message}
                    {...register('password', {
                      required: 'Password is required',
                      minLength: { value: 6, message: 'At least 6 characters' },
                    })}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3.5 top-[42px] text-ink-soft transition-colors hover:text-blue"
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      {showPassword ? (
                        <motion.span
                          key="hide"
                          initial={{ opacity: 0, rotate: -45, scale: 0.6 }}
                          animate={{ opacity: 1, rotate: 0, scale: 1 }}
                          exit={{ opacity: 0, rotate: 45, scale: 0.6 }}
                          transition={{ duration: 0.2 }}
                          className="inline-flex"
                        >
                          <FiEyeOff size={18} />
                        </motion.span>
                      ) : (
                        <motion.span
                          key="show"
                          initial={{ opacity: 0, rotate: 45, scale: 0.6 }}
                          animate={{ opacity: 1, rotate: 0, scale: 1 }}
                          exit={{ opacity: 0, rotate: -45, scale: 0.6 }}
                          transition={{ duration: 0.2 }}
                          className="inline-flex"
                        >
                          <FiEye size={18} />
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </button>
                </motion.div>

                <motion.div
                  custom={4}
                  variants={fieldVariants}
                  initial="hidden"
                  animate="show"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  className="group relative overflow-hidden rounded-2xl"
                >
                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full !py-3 transition-shadow duration-300 hover:shadow-[0_10px_30px_rgba(37,99,235,0.3)]"
                  >
                    <span className="flex items-center justify-center gap-2">
                      {loading ? (
                        <>
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                          Creating...
                        </>
                      ) : (
                        <>
                          Create Organization
                          <motion.span
                            animate={{ x: [0, 4, 0] }}
                            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                            className="inline-flex"
                          >
                            <FiArrowRight />
                          </motion.span>
                        </>
                      )}
                    </span>
                  </Button>
                  {/* Shine sweep on hover */}
                  <span className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-white/30 blur-md opacity-0 transition-all duration-700 ease-out group-hover:translate-x-[420%] group-hover:opacity-100" />
                </motion.div>
              </form>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.7 }}
                className="mt-4 text-center text-sm text-ink-soft"
              >
                Already have an account?{' '}
                <Link to="/login" className="group relative font-medium text-blue">
                  Log in
                  <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-blue transition-all duration-300 group-hover:w-full" />
                </Link>
              </motion.p>
            </div>
          </motion.div>
        </div>
        {/* RIGHT SIDE — orb panel */}
        <div
          className="hidden lg:flex items-center justify-center px-12"
          style={{ perspective: 1000 }}
          onMouseMove={handleOrbMouseMove}
          onMouseLeave={handleOrbMouseLeave}
        >
          <div className="relative flex flex-col items-center justify-center w-full">

            {/* Background Glow */}
            <motion.div
              animate={{ scale: [1, 1.06, 1] }}
              transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute h-[700px] w-[700px] rounded-full bg-blue/10 blur-[180px]"
            />

            {/* Orb Section — tilts gently toward the cursor */}
            <motion.div
              style={{
                rotateX: orbRotateX,
                rotateY: orbRotateY,
                transformStyle: 'preserve-3d',
              }}
              className="relative h-[420px] w-[420px]"
            >

              {/* Orbit 1 (outer ring for extra depth) */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 90, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0 rounded-full border border-dashed border-blue/10"
              />

              {/* Orbit 2 */}
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-8 rounded-full border border-blue/10"
              />

              {/* Orbit 3 */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-14 rounded-full border border-blue/10"
              />

              {/* Glass Orb (smaller) */}
              <motion.div
                animate={{
                  boxShadow: [
                    '0 0 80px rgba(37,99,235,0.12)',
                    '0 0 100px rgba(37,99,235,0.22)',
                    '0 0 80px rgba(37,99,235,0.12)',
                  ],
                  scale: [1, 1.02, 1],
                }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                className="
                  absolute
                  inset-[105px]
                  rounded-full
                  border
                  border-white/70
                  bg-white/45
                  backdrop-blur-3xl
                "
              />

              {/* Inner Glow */}
              <motion.div
                animate={{ opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="
                  absolute
                  inset-16
                  rounded-full
                  bg-gradient-to-br
                  from-white/40
                  to-blue/10
                  blur-sm
                "
              />

              {/* Rotating Glass Ring */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
                className="
                  absolute
                  left-1/2
                  top-1/2
                  h-[210px]
                  w-[210px]
                  -translate-x-1/2
                  -translate-y-1/2
                  rounded-full
                  border
                  border-white/30
                "
              />

              {/* Logo Glow (animated) */}
              <motion.div
                animate={{
                  scale: [1, 1.15, 1],
                  opacity: [0.7, 1, 0.7],
                }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                className="
                  absolute
                  left-1/2
                  top-1/2
                  h-40
                  w-40
                  -translate-x-1/2
                  -translate-y-1/2
                  rounded-full
                  bg-white
                  blur-3xl
                "
              />

              {/* Orbiting Particles */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0"
              >
                <div className="absolute left-1/2 top-[72px] h-3 w-3 -translate-x-1/2 rounded-full bg-blue shadow-lg" />
              </motion.div>

              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0"
              >
                <div className="absolute left-1/2 bottom-[72px] h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-blue-light" />
              </motion.div>

              {/* Third orbiting particle for extra motion */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-6"
              >
                <div className="absolute left-0 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-blue/70 shadow-md" />
              </motion.div>

              {/* Logo Placeholder */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                whileHover={{ scale: 1.05, rotate: 2 }}
                className="
                  absolute
                  left-1/2
                  top-1/2
                  -translate-x-1/2
                  -translate-y-1/2
                "
              >
                <motion.img
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                  src={logo}
                  alt="Logo"
                  className="
                    h-75
                    w-75
                    object-contain
                    drop-shadow-[0_10px_30px_rgba(37,99,235,0.25)]
                  "
                />
              </motion.div>

              {/* Floating Orb 1 */}
              <motion.div
                animate={{ y: [0, -15, 0], x: [0, 10, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute right-2 top-10 h-16 w-16 rounded-full border border-white/60 bg-white/30 backdrop-blur-xl"
              />

              {/* Floating Orb 2 */}
              <motion.div
                animate={{ y: [0, 15, 0] }}
                transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute bottom-12 left-4 h-14 w-14 rounded-full border border-white/60 bg-white/30 backdrop-blur-xl"
              />

              {/* Extra Floating Orbs */}
              <motion.div
                animate={{ y: [0, -12, 0], x: [0, 8, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute left-10 top-20 h-10 w-10 rounded-full border border-white/70 bg-white/50 backdrop-blur-xl"
              />

              <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute right-10 bottom-20 h-8 w-8 rounded-full border border-white/70 bg-white/60 backdrop-blur-xl"
              />

              {/* Sparkles */}
              <motion.div
                animate={{ opacity: [0.3, 1, 0.3], scale: [1, 1.3, 1] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute top-16 left-10 h-2 w-2 rounded-full bg-white shadow-lg"
              />
              <motion.div
                animate={{ opacity: [1, 0.3, 1], scale: [1, 1.3, 1] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute bottom-20 right-14 h-2 w-2 rounded-full bg-white shadow-lg"
              />
              <motion.div
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute top-24 right-24 h-1.5 w-1.5 rounded-full bg-blue-light"
              />
              <motion.div
                animate={{ opacity: [1, 0.4, 1] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute bottom-24 left-20 h-1.5 w-1.5 rounded-full bg-blue-light"
              />
            </motion.div>

            {/* Heading */}
            <div className="-mt-6 text-center">
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="font-heading text-2xl xl:text-6xl font-bold leading-[0.95] tracking-tight"
              >
                <span className="text-ink">Build your</span>

                <motion.span
                  animate={{ backgroundPosition: ['0% center', '200% center', '0% center'] }}
                  transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                  className="
                    block
                    bg-gradient-to-r
                    from-blue-dark
                    via-blue
                    to-blue-light
                    bg-clip-text
                    text-transparent
                  "
                >
                  Institution.
                </motion.span>
              </motion.h1>

              <motion.div
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 80, opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="mx-auto mt-5 h-[3px] rounded-full bg-blue/20"
              />

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.5 }}
                className="mt-6 max-w-md text-lg leading-relaxed text-ink-soft"
              >
                Set up your college or institution
                <br />
                and become its first admin in minutes.
              </motion.p>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
