import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion'
import {
  Users, ShieldCheck, CalendarCheck, BarChart3, Building2, FileDown,
  ArrowRight, CheckCircle2, TrendingUp, Menu, X, Twitter, Linkedin, Github,
  Sparkles, Camera, Check, RefreshCw, Send, Scan, UserCheck, Play, Pause,
  Bell, Lock, Database, GraduationCap, BookOpen, MousePointerClick, Zap,
  Monitor, Smartphone, Tablet
} from 'lucide-react'

import classroomScanImage from '../../assets/images/classroom_face_scan_demo.png'
import dashboardPreviewImage from '../../assets/images/ai_attendance_dashboard_preview.png'
import laptopDashboardImage from '../../assets/images/fabsence_dashboard_laptop.png'
import multiDeviceMockupImage from '../../assets/images/fabsence_multi_device_mockup.png'

/* ─────────────────────────────────────────────────────────────
   GLOBAL STYLES & DYNAMIC LIGHTING EFFECTS
─────────────────────────────────────────────────────────────── */
function StyleInjector() {
  return (
    <style dangerouslySetInnerHTML={{ __html: `
      @keyframes laser-scan {
        0%   { top: 0%;   opacity: 0.8; }
        50%  { opacity: 1; }
        100% { top: 100%; opacity: 0.8; }
      }
      @keyframes float-orb {
        0%, 100% { transform: translateY(0px) scale(1); opacity: 0.4; }
        50%       { transform: translateY(-20px) scale(1.08); opacity: 0.75; }
      }
      @keyframes fabsence-glow-revolve {
        0%   { background-position: 0% 50%; }
        50%  { background-position: 100% 50%; }
        100% { background-position: 0% 50%; }
      }
      @keyframes btn-pulse {
        0%, 100% { box-shadow: 0 0 0 0 rgba(37,99,235,0.35); }
        50%       { box-shadow: 0 0 25px 6px rgba(37,99,235,0.55); }
      }
      @keyframes pedal-rotate {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }

      /* Glowing revolving gradient text for "Fabsence" */
      .fabsence-glow-text {
        background: linear-gradient(
          270deg,
          #1e40af, #2563eb, #3b82f6, #60a5fa, #93c5fd, #3b82f6, #2563eb, #1e40af
        );
        background-size: 400% 400%;
        -webkit-background-clip: text;
        background-clip: text;
        -webkit-text-fill-color: transparent;
        animation: fabsence-glow-revolve 4s ease infinite;
        filter: drop-shadow(0 0 14px rgba(96,165,250,0.6));
      }

      /* Behind-container glowing aura effect (NOT overlapped on top of content) */
      .card-glow-wrap {
        position: relative;
        isolation: isolate;
        transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .card-glow-wrap::after {
        content: '';
        position: absolute;
        inset: -8px;
        border-radius: inherit;
        background: radial-gradient(ellipse at center, rgba(37,99,235,0.4) 0%, rgba(96,165,250,0.15) 50%, transparent 75%);
        z-index: -1;
        opacity: 0;
        filter: blur(20px);
        transition: opacity 0.4s ease, filter 0.4s ease;
        pointer-events: none;
      }
      .card-glow-wrap:hover {
        transform: translateY(-10px);
      }
      .card-glow-wrap:hover::after {
        opacity: 1;
        filter: blur(26px);
      }

      /* Button perpetual moving pulse glow */
      .btn-glow {
        animation: btn-pulse 2.4s ease-in-out infinite;
        transition: all 0.3s ease;
      }
      .btn-glow:hover {
        transform: translateY(-2px) scale(1.03);
      }

      .glass-card {
        background: rgba(255, 255, 255, 0.85);
        backdrop-filter: blur(24px);
        -webkit-backdrop-filter: blur(24px);
        border: 1px solid rgba(255, 255, 255, 0.95);
        box-shadow: 0 10px 40px -10px rgba(37, 99, 235, 0.12);
      }
      .glass-dark {
        background: rgba(15, 23, 42, 0.88);
        backdrop-filter: blur(24px);
        -webkit-backdrop-filter: blur(24px);
        border: 1px solid rgba(255, 255, 255, 0.14);
        box-shadow: 0 20px 50px -10px rgba(37, 99, 235, 0.3);
      }
      .perspective-1000 { perspective: 1000px; }
      .preserve-3d { transform-style: preserve-3d; }
    ` }} />
  )
}

/* ─────────────────────────────────────────────────────────────
   AMBIENT BACKGROUND LIGHTING
─────────────────────────────────────────────────────────────── */
function AmbientBg() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10 bg-slate-50">
      <div 
        className="absolute inset-0 opacity-[0.16]" 
        style={{
          backgroundImage: `linear-gradient(rgba(37,99,235,0.08) 1px,transparent 1px),linear-gradient(90deg,rgba(37,99,235,0.08) 1px,transparent 1px)`,
          backgroundSize: '44px 44px',
        }} 
      />
      <div className="absolute top-0 left-1/4 w-[50rem] h-[50rem] bg-blue/15 rounded-full blur-[160px] animate-[float-orb_10s_infinite_ease-in-out]" />
      <div className="absolute top-1/2 right-0 w-[42rem] h-[42rem] bg-blue-light/20 rounded-full blur-[150px] animate-[float-orb_14s_infinite_ease-in-out]" />
      <div className="absolute bottom-0 left-0 w-[38rem] h-[38rem] bg-blue-dark/10 rounded-full blur-[140px] animate-[float-orb_12s_infinite_ease-in-out]" />
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   TOP NAVBAR (Only 5 navigation links requested)
─────────────────────────────────────────────────────────────── */
function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navLinks = [
    { href: '#hero', label: 'Home' },
    { href: '#features', label: 'Features' },
    { href: '#about', label: 'About' },
    { href: '#fabsence-overview', label: 'Fabsence' },
    { href: '#contact', label: 'Contacts' },
  ]

  return (
    <header className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
      scrolled 
        ? 'bg-white/75 backdrop-blur-2xl border-b border-blue/15 shadow-lg shadow-blue/5 py-3.5' 
        : 'bg-transparent py-5'
    }`}>
      <div className="max-w-7xl mx-auto px-6 md:px-10 flex items-center justify-between">
        {/* Brand Logo with Glow */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-dark via-blue to-blue-light flex items-center justify-center shadow-lg shadow-blue/30 group-hover:scale-105 transition-transform duration-300">
            <span className="text-white font-heading font-extrabold text-xl">F</span>
          </div>
          <span className="text-2xl font-heading font-extrabold fabsence-glow-text tracking-tight">Fabsence</span>
        </Link>

        {/* Desktop Nav - Only Home, Features, About, Fabsence, Contacts */}
        <nav className="hidden md:flex items-center gap-9 text-sm font-semibold text-ink-soft">
          {navLinks.map(({ href, label }) => (
            <a
              key={href}
              href={href}
              className="hover:text-blue transition duration-300 relative after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[2px] after:bg-blue hover:after:w-full after:transition-all"
            >
              {label}
            </a>
          ))}
        </nav>

        {/* Action Buttons */}
        <div className="hidden md:flex items-center gap-4">
          <Link 
            to="/login" 
            className="text-sm font-semibold text-ink hover:text-blue px-4 py-2 transition duration-300"
          >
            Login
          </Link>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.96 }}>
            <Link 
              to="/signup" 
              className="btn-glow text-sm font-bold text-white bg-gradient-to-r from-blue-dark via-blue to-blue-light px-6 py-2.5 rounded-xl shadow-lg shadow-blue/25 flex items-center gap-2"
            >
              <Sparkles size={15} /> Get Started
            </Link>
          </motion.div>
        </div>

        {/* Mobile Toggle */}
        <button 
          className="md:hidden w-10 h-10 flex items-center justify-center text-ink rounded-lg bg-blue/5 border border-blue/10" 
          onClick={() => setMenuOpen((o) => !o)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full inset-x-0 bg-white/95 backdrop-blur-2xl border-b border-blue/10 px-6 py-6 flex flex-col gap-4 shadow-xl"
          >
            {navLinks.map(({ href, label }) => (
              <a 
                key={href} 
                href={href} 
                onClick={() => setMenuOpen(false)} 
                className="text-sm font-semibold text-ink hover:text-blue py-1.5 border-b border-slate-100"
              >
                {label}
              </a>
            ))}
            <div className="flex gap-4 pt-2">
              <Link to="/login" onClick={() => setMenuOpen(false)} className="flex-1 text-center text-sm font-semibold text-ink bg-slate-100 py-2.5 rounded-xl border border-slate-200">Login</Link>
              <Link to="/signup" onClick={() => setMenuOpen(false)} className="flex-1 text-center text-sm font-bold text-white bg-blue py-2.5 rounded-xl shadow-md">Get Started</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

/* ─────────────────────────────────────────────────────────────
   HERO SECTION (Fabsence title highlight + Multi-device Mockup)
─────────────────────────────────────────────────────────────── */
function Hero() {
  const containerRef = useRef(null)
  const [coords, setCoords] = useState({ x: 0, y: 0 })
  const [hovered, setHovered] = useState(false)

  const { scrollY } = useScroll()
  const heroY = useTransform(scrollY, [0, 500], [0, 80])

  const handleMouseMove = (e) => {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    setCoords({ x, y })
  }

  const transformStyle = hovered
    ? {
        transform: `perspective(1000px) rotateY(${coords.x * 22}deg) rotateX(${coords.y * -22}deg) translateZ(20px)`,
        transition: 'transform 0.1s ease-out'
      }
    : {
        transform: 'perspective(1000px) rotateY(0deg) rotateX(0deg) translateZ(0px)',
        transition: 'transform 0.8s cubic-bezier(0.2, 0.8, 0.2, 1)'
      }

  return (
    <section 
      id="hero"
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false)
        setCoords({ x: 0, y: 0 })
      }}
      className="relative pt-36 pb-24 px-6 md:px-10 max-w-7xl mx-auto overflow-visible select-none"
    >
      <AmbientBg />

      <div className="grid lg:grid-cols-12 gap-12 items-center">
        {/* Left Side — Fabsence Highlight Title */}
        <motion.div 
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="lg:col-span-6 flex flex-col"
        >
          <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-blue bg-blue/10 px-4 py-2 rounded-full mb-6 w-fit border border-blue/20 shadow-sm">
            <Sparkles size={14} className="text-blue animate-pulse" />
            Smart University Attendance Ecosystem
          </div>

          <h1 className="text-5xl md:text-6xl lg:text-7xl font-heading font-extrabold text-ink leading-[1.06] mb-6">
            <span className="fabsence-glow-text text-6xl md:text-7xl lg:text-8xl block mb-1">
              Fabsence
            </span>
            <span className="text-xl md:text-2xl font-semibold text-slate-500 block mt-2">
              Auto Classroom Attendance System
            </span>
          </h1>

          <p className="text-ink-soft text-base md:text-lg leading-relaxed mb-9 max-w-xl font-medium">
            Transform manual roll calls into automated face recognition check-ins. Lecturers capture the classroom frame — Fabsence recognizes every student in real time.
          </p>

          {/* Interactive Action Buttons */}
          <div className="flex flex-wrap items-center gap-4">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.96 }}>
              <Link 
                to="/signup" 
                className="btn-glow inline-flex items-center gap-2.5 text-white bg-gradient-to-r from-blue-dark via-blue to-blue-light px-8 py-4 rounded-2xl shadow-xl font-bold text-base"
              >
                Get Started Free <ArrowRight size={18} />
              </Link>
            </motion.div>
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
              <Link 
                to="/login" 
                className="inline-flex items-center gap-2 text-ink font-bold px-8 py-4 rounded-2xl border border-slate-200 bg-white/80 hover:bg-slate-50 transition-all text-base shadow-sm"
              >
                Login Console
              </Link>
            </motion.div>
          </div>
        </motion.div>

        {/* Right Side — Laptop, Tablet & Mobile Multi-Device Rolling Showcase */}
        <div className="lg:col-span-6 perspective-1000 relative flex justify-center items-center w-full">
          <motion.div 
            style={{ ...transformStyle, y: heroY }}
            className="w-full max-w-[560px] preserve-3d cursor-pointer card-glow-wrap rounded-[2.5rem]"
          >
            <div className="relative rounded-[2.5rem] overflow-hidden bg-white/60 border border-white/80 backdrop-blur-xl p-4 shadow-2xl">
              {/* Floating Pedestal Graphic with Multi-device image */}
              <div className="relative rounded-2xl overflow-hidden bg-gradient-to-b from-blue/5 to-blue/15 p-2">
                <img 
                  src={multiDeviceMockupImage} 
                  alt="Fabsence Laptop, Tablet, Mobile Mockup"
                  className="w-full h-auto object-contain rounded-xl shadow-lg transition-transform duration-500 group-hover:scale-105"
                />
                
                {/* Floating status badges */}
                <div className="absolute top-4 left-4 flex items-center gap-2 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full shadow-md border border-slate-100">
                  <Monitor size={14} className="text-blue" />
                  <span className="text-[11px] font-bold text-ink">Desktop Portal</span>
                </div>
                <div className="absolute bottom-6 right-4 flex items-center gap-2 bg-slate-900/90 text-white backdrop-blur-md px-3 py-1.5 rounded-full shadow-md border border-slate-700">
                  <Smartphone size={14} className="text-emerald-400" />
                  <span className="text-[11px] font-bold">Mobile Camera Scanner</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

/* ─────────────────────────────────────────────────────────────
   SECOND SCROLL: FABSENCE DASHBOARD & ANALYTICS CARD
─────────────────────────────────────────────────────────────── */
function DashboardAnalyticsCard() {
  return (
    <div className="bg-white border border-slate-100 rounded-[2.5rem] shadow-xl p-6 md:p-8 relative overflow-hidden">
      {/* Console Header */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100 relative z-10">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-danger/80" />
          <span className="w-3 h-3 rounded-full bg-warning/80" />
          <span className="w-3 h-3 rounded-full bg-success/80" />
          <span className="text-xs font-mono font-bold text-ink-soft ml-2">Fabsence Live System</span>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-blue/10 border border-blue/20">
          <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
          <span className="text-[10px] text-blue font-extrabold tracking-wider uppercase">AI Engine Active</span>
        </div>
      </div>

      {/* Main Bar Graph Card */}
      <div className="bg-slate-50/80 border border-slate-100 rounded-2xl p-5 mb-6 shadow-inner relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm font-heading font-extrabold text-ink flex items-center gap-2">
              <TrendingUp size={16} className="text-blue" /> Classroom Attendance Trends
            </p>
            <p className="text-xs text-ink-soft font-medium">Real-time attendance rates by weekday</p>
          </div>
          <span className="text-xs font-bold text-success bg-success/15 px-3 py-1 rounded-full">
            +98.4% Present
          </span>
        </div>

        {/* Dynamic Animated Motion Bars */}
        <div className="flex items-end gap-4 h-32 pt-4 px-2 justify-between">
          {[
            { day: 'Mon', pct: 92 },
            { day: 'Tue', pct: 96 },
            { day: 'Wed', pct: 94 },
            { day: 'Thu', pct: 98 },
            { day: 'Fri', pct: 99 },
          ].map((bar, i) => (
            <div key={bar.day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group cursor-pointer">
              <span className="text-[11px] font-bold text-blue opacity-0 group-hover:opacity-100 transition-opacity">
                {bar.pct}%
              </span>
              <motion.div
                initial={{ height: 0 }}
                whileInView={{ height: `${bar.pct}%` }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 + 0.2, duration: 1, ease: 'easeOut' }}
                className="w-full bg-gradient-to-t from-blue-dark via-blue to-blue-light rounded-t-xl relative group-hover:scale-105 transition-transform shadow-md shadow-blue/20"
              >
                <div className="absolute inset-x-0 top-0 h-1 bg-white/60 rounded-t-xl" />
              </motion.div>
              <span className="text-xs text-ink-soft font-semibold">{bar.day}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Live Verified Stream */}
      <div className="space-y-3 relative z-10">
        <p className="text-xs font-extrabold text-ink uppercase tracking-wider">Live Verified Check-ins</p>
        {[
          { name: 'Arjun Rajan', dept: 'CSE Sem 6', status: 'Verified', time: 'Just now' },
          { name: 'Kavya Menon', dept: 'CSE Sem 6', status: 'Verified', time: 'Just now' },
          { name: 'Meera Iyer', dept: 'ECE Sem 4', status: 'Verified', time: '1m ago' },
        ].map((item, idx) => (
          <motion.div
            key={item.name}
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.12 + 0.4 }}
            className="flex items-center justify-between bg-slate-50 border border-slate-100 p-3 rounded-xl hover:border-blue/30 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-blue/10 text-blue flex items-center justify-center font-bold text-xs">
                <UserCheck size={16} />
              </div>
              <div>
                <p className="text-xs font-bold text-ink">{item.name}</p>
                <p className="text-[10px] text-ink-soft font-medium">{item.dept}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-success bg-success/15 px-2 py-0.5 rounded-full flex items-center gap-1">
                <Check size={11} /> {item.status}
              </span>
              <span className="text-[10px] text-ink-soft/70 font-mono">{item.time}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

function OverviewSection() {
  const features = [
    { icon: ShieldCheck, title: 'Role-Based Access', text: 'Tailored portals for Administrators, Faculty, and Students.' },
    { icon: Scan, title: 'Instant AI Check-in', text: 'Podium face recognition registers classroom attendance in milliseconds.' },
    { icon: BarChart3, title: 'Trending Analytics', text: 'Real-time charts, subject statistics, and threshold alerts.' },
    { icon: Building2, title: 'Department Sync', text: 'Seamless mapping across Courses, Departments, and Subjects.' },
  ]

  return (
    <section id="fabsence-overview" className="relative py-28 px-6 md:px-10 max-w-7xl mx-auto border-t border-slate-200/60">
      <div className="grid lg:grid-cols-12 gap-14 items-center">
        {/* Left Side — Analytics Card (shifted to second scroll) */}
        <motion.div 
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="lg:col-span-6 card-glow-wrap rounded-[2.5rem]"
        >
          <DashboardAnalyticsCard />
        </motion.div>

        {/* Right Side — Small Features Highlights */}
        <motion.div 
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="lg:col-span-6 flex flex-col"
        >
          <span className="inline-block text-xs font-extrabold tracking-widest uppercase text-blue bg-blue/10 px-4 py-1.5 rounded-full mb-4 w-fit border border-blue/20">
            Real-Time Analytics & Controls
          </span>
          <h2 className="text-3xl md:text-4xl font-heading font-extrabold text-ink mb-6 leading-tight">
            Automated Attendance Engine For{' '}
            <span className="fabsence-glow-text">Modern Campuses</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {features.map(({ icon: Icon, title, text }) => (
              <div 
                key={title} 
                className="card-glow-wrap rounded-2xl"
              >
                <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all">
                  <div className="w-10 h-10 rounded-xl bg-blue/10 text-blue flex items-center justify-center mb-3">
                    <Icon size={20} />
                  </div>
                  <h4 className="text-sm font-heading font-extrabold text-ink mb-1">{title}</h4>
                  <p className="text-xs text-ink-soft font-medium leading-relaxed">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}

/* ─────────────────────────────────────────────────────────────
   THIRD SCROLL: FEATURES GRID (Behind-container Glow)
─────────────────────────────────────────────────────────────── */
const websiteFeatures = [
  { icon: ShieldCheck, title: 'Role-Based Access', points: ['Admin, Faculty & Student portals', 'Granular permission controls', 'Secure role dashboards'] },
  { icon: Scan, title: 'AI Face Check-in', points: ['Classroom scan from podium', 'Multi-face detection instantly', 'Zero proxy attendance'] },
  { icon: BarChart3, title: 'Trending Analytics', points: ['Weekly attendance graphs', 'Subject-wise performance', 'Threshold alerts & warnings'] },
  { icon: Building2, title: 'Department Sync', points: ['Courses, Subjects & Dept sync', 'Semester-wise mapping', 'Real-time timetable updates'] },
  { icon: FileDown, title: 'Instant Export', points: ['Excel & CSV attendance logs', 'PDF compliance reports', 'One-click download'] },
  { icon: TrendingUp, title: 'Real-Time Matrices', points: ['Live classroom percentages', 'Active lecture monitoring', 'Instant attendance sync'] },
]

function FeaturesSection() {
  return (
    <section id="features" className="relative py-28 px-6 md:px-10 max-w-7xl mx-auto border-t border-slate-200/60">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="text-center max-w-3xl mx-auto mb-20"
      >
        <span className="inline-block text-xs font-extrabold tracking-widest uppercase text-blue bg-blue/10 px-4 py-1.5 rounded-full mb-4 border border-blue/20">
          Core Capabilities
        </span>
        <h2 className="text-3xl md:text-5xl font-heading font-extrabold text-ink mb-4 leading-tight">
          Everything Your College Needs
        </h2>
        <p className="text-ink-soft text-base font-medium">
          Built for modern higher education — eliminating manual registers, proxy attendance, and data delays.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {websiteFeatures.map(({ icon: Icon, title, points }, i) => (
          <motion.div
            key={title}
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ delay: i * 0.08, duration: 0.5, type: 'spring', stiffness: 180, damping: 22 }}
            className="card-glow-wrap rounded-[1.75rem] cursor-pointer"
          >
            {/* Clean white card — glowing light behind container */}
            <div className="h-full bg-white border border-slate-100 rounded-[1.75rem] p-7 shadow-sm hover:shadow-lg hover:border-blue/20 transition-all duration-300 relative overflow-hidden group">
              <div className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-blue-dark via-blue to-blue-light p-3 flex items-center justify-center text-white mb-5 shadow-md shadow-blue/20 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 w-fit">
                <Icon size={24} />
              </div>

              <h3 className="text-lg font-heading font-extrabold text-ink mb-4 group-hover:text-blue transition-colors">
                {title}
              </h3>

              <ul className="space-y-2">
                {points.map((pt) => (
                  <li key={pt} className="flex items-center gap-2.5 text-sm text-ink-soft font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue/60 shrink-0" />
                    {pt}
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

/* ─────────────────────────────────────────────────────────────
   FOURTH SCROLL: AI SCANNER DEMO (Accurate face tracking)
─────────────────────────────────────────────────────────────── */
const SCANNER_STUDENTS = [
  { name: 'Arjun Rajan', gender: 'M', box: { top: '18%', left: '14%', width: '110px', height: '120px' } },
  { name: 'Kavya Menon', gender: 'F', box: { top: '20%', left: '38%', width: '110px', height: '120px' } },
  { name: 'Ravi Shankar', gender: 'M', box: { top: '19%', left: '64%', width: '110px', height: '120px' } },
  { name: 'Meera Iyer', gender: 'F', box: { top: '54%', left: '26%', width: '110px', height: '120px' } },
  { name: 'Siddharth Verma', gender: 'M', box: { top: '54%', left: '60%', width: '110px', height: '120px' } },
]

function AIScannerDemo() {
  const [isScanning, setIsScanning] = useState(true)
  const [detected, setDetected] = useState([])

  useEffect(() => {
    if (!isScanning) return
    let idx = 0
    setDetected([])
    const timer = setInterval(() => {
      idx = (idx + 1) % (SCANNER_STUDENTS.length + 1)
      if (idx === 0) setDetected([])
      else setDetected(SCANNER_STUDENTS.slice(0, idx))
    }, 1200)
    return () => clearInterval(timer)
  }, [isScanning])

  return (
    <section id="scanner-demo" className="relative py-28 px-6 md:px-10 max-w-7xl mx-auto border-t border-slate-200/60">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="text-center max-w-3xl mx-auto mb-16"
      >
        <span className="inline-block text-xs font-extrabold tracking-widest uppercase text-blue bg-blue/10 px-4 py-1.5 rounded-full mb-4 border border-blue/20">
          Smart Automatic Scanning
        </span>
        <h2 className="text-3xl md:text-5xl font-heading font-extrabold mb-5 leading-tight">
          Lecturer Scans Classroom.{' '}
          <span className="fabsence-glow-text">
            Attendance Marked Automatically.
          </span>
        </h2>
        <p className="text-ink-soft text-base md:text-lg font-medium">
          Stand at the podium, capture the classroom frame — Fabsence detects faces and logs attendance instantly.
        </p>
      </motion.div>

      {/* Grid: Side Camera View + Side Bulletins */}
      <div className="grid lg:grid-cols-12 gap-10 items-center">
        {/* Left (7 Cols) — Camera Viewfinder */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="lg:col-span-7 card-glow-wrap rounded-[2.5rem]"
        >
          <div className="glass-dark rounded-[2.5rem] p-5 md:p-6 shadow-2xl relative overflow-hidden">
            {/* Header controls */}
            <div className="flex items-center justify-between gap-4 mb-4 pb-3 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-blue/20 border border-blue/40 flex items-center justify-center text-blue-light">
                  <Camera size={16} />
                </div>
                <div>
                  <p className="text-white font-bold text-xs">Podium Live Camera View</p>
                  <p className="text-[10px] text-slate-400 font-medium">CSE 301 · Lecture Room 4B</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => { setIsScanning(p => !p); setDetected([]) }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue text-white text-[11px] font-bold shadow-lg"
                >
                  {isScanning ? <Pause size={12} /> : <Play size={12} />}
                  {isScanning ? 'Pause' : 'Resume'}
                </button>
                <span className="text-[10px] text-emerald-400 font-mono bg-emerald-950/60 border border-emerald-500/30 px-2.5 py-1 rounded-xl flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  {detected.length} Detected
                </span>
              </div>
            </div>

            {/* Viewfinder image */}
            <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 h-[360px]">
              <img
                src={classroomScanImage}
                alt="Classroom face scan"
                className="w-full h-full object-cover opacity-85"
              />

              {/* Laser scan line */}
              {isScanning && (
                <div className="absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_18px_#38bdf8] animate-[laser-scan_3.5s_infinite_linear] pointer-events-none" />
              )}

              {/* Dynamic face boxes */}
              {detected.filter(Boolean).map((s) => (
                <motion.div
                  key={s.name}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.3, type: 'spring' }}
                  className="absolute hidden md:block pointer-events-none"
                  style={s.box}
                >
                  <div className="relative w-full h-full">
                    <div className="absolute inset-0 rounded-lg border-2 border-emerald-400 bg-emerald-500/10 shadow-[0_0_16px_rgba(52,211,153,0.5)]" />
                    <div className="absolute -bottom-7 left-1/2 -translate-x-1/2 bg-emerald-500 text-slate-950 px-2 py-0.5 rounded text-[10px] font-extrabold whitespace-nowrap flex items-center gap-1 shadow-md">
                      <Check size={10} strokeWidth={3} /> {s.name}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Right (5 Cols) — Podium Method Bulletins */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="lg:col-span-5 flex flex-col gap-4"
        >
          <h3 className="text-2xl font-heading font-extrabold text-ink mb-2">
            The Podium Scan Workflow
          </h3>

          {[
            { step: '01', title: 'Podium Setup', text: 'Instructor logs into Fabsence portal on laptop or smartphone at the podium.' },
            { step: '02', title: 'Classroom Frame Capture', text: 'Direct camera toward the hall — high-res AI frame captures all seats.' },
            { step: '03', title: 'Real-Time Face Match', text: 'Neural vision engine matches biometric facial features in milliseconds.' },
            { step: '04', title: 'Instant Register Sync', text: 'Attendance is locked into institutional database with zero proxy possibility.' },
          ].map(({ step, title, text }) => (
            <div key={step} className="card-glow-wrap rounded-2xl">
              <div className="bg-white border border-slate-100 p-4 rounded-2xl shadow-sm flex items-start gap-4 hover:border-blue/20 transition-colors">
                <span className="text-base font-extrabold text-blue bg-blue/10 px-3 py-1 rounded-xl">
                  {step}
                </span>
                <div>
                  <h4 className="text-sm font-heading font-bold text-ink mb-0.5">{title}</h4>
                  <p className="text-xs text-ink-soft font-medium leading-relaxed">{text}</p>
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

/* ─────────────────────────────────────────────────────────────
   FIFTH SCROLL: ABOUT SECTION (Icon Grid — Paragraphs removed)
─────────────────────────────────────────────────────────────── */
const aboutFeatures = [
  { icon: GraduationCap, text: 'Built specifically for academic institutions' },
  { icon: Zap, text: 'Attendance marked in under 2 seconds' },
  { icon: Lock, text: 'Biometric proof — zero proxy possibilities' },
  { icon: Bell, text: 'Instant low-attendance threshold alerts' },
  { icon: Database, text: 'Centralized attendance database & exports' },
  { icon: BookOpen, text: 'Subject-wise & semester-wise attendance view' },
]

function AboutSection() {
  return (
    <section id="about" className="py-28 px-6 md:px-10 max-w-7xl mx-auto border-t border-slate-200/60">
      <div className="grid lg:grid-cols-12 gap-14 items-center">
        {/* Left — Admin Dashboard Image */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="lg:col-span-6 card-glow-wrap rounded-[2.5rem]"
        >
          <div className="relative rounded-[2.5rem] overflow-hidden shadow-2xl border border-slate-100 group cursor-pointer">
            <img
              src={dashboardPreviewImage}
              alt="Fabsence Platform UI"
              className="w-full h-[420px] object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent p-8 flex flex-col justify-end">
              <span className="fabsence-glow-text font-heading font-extrabold text-2xl mb-1">Fabsence</span>
              <p className="text-xs text-slate-300 leading-relaxed max-w-sm">
                Transforming classroom attendance management for modern educational institutions worldwide.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Right — Icon Grid Feature Cards (No paragraphs) */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="lg:col-span-6"
        >
          <span className="inline-block text-xs font-extrabold tracking-widest uppercase text-blue bg-blue/10 px-4 py-1.5 rounded-full mb-4 border border-blue/20">
            About Fabsence
          </span>
          <h2 className="text-3xl md:text-4xl font-heading font-extrabold mb-6 leading-tight">
            Designed for Modern Lecturers &{' '}
            <span className="fabsence-glow-text">Higher Education</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {aboutFeatures.map(({ icon: Icon, text }, i) => (
              <motion.div
                key={text}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.4 }}
                className="card-glow-wrap rounded-2xl cursor-pointer"
              >
                <div className="flex items-center gap-3.5 p-4 bg-white border border-slate-100 rounded-2xl hover:border-blue/25 hover:shadow-md transition-all group">
                  <div className="w-10 h-10 rounded-xl bg-blue/10 text-blue flex items-center justify-center shrink-0 group-hover:bg-blue group-hover:text-white transition-colors">
                    <Icon size={18} />
                  </div>
                  <span className="text-sm text-ink font-semibold leading-snug group-hover:text-blue transition-colors">{text}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}

/* ─────────────────────────────────────────────────────────────
   SIXTH SCROLL: CONTACT CTA (Clean Form + Interactive buttons)
─────────────────────────────────────────────────────────────── */
function ContactCTA() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    setTimeout(() => {
      setIsSubmitting(false)
      setSubmitted(true)
      setFormData({ name: '', email: '', message: '' })
    }, 1200)
  }

  return (
    <section id="contact" className="py-28 px-6 md:px-10 max-w-7xl mx-auto border-t border-slate-200/60">
      <div className="grid lg:grid-cols-12 gap-16 items-center">
        {/* Left */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-6 flex flex-col"
        >
          <span className="inline-block text-xs font-extrabold tracking-widest uppercase text-blue bg-blue/10 px-4 py-1.5 rounded-full mb-4 w-fit border border-blue/20">
            Get In Touch
          </span>
          <h2 className="text-3xl md:text-5xl font-heading font-extrabold text-ink mb-5 leading-tight">
            Ready to Modernize Your Lecture Portal?
          </h2>
          <p className="text-ink-soft text-base mb-8 font-medium">
            Join institutions moving beyond physical registers. Schedule a demo or start your free account today.
          </p>
          <div className="flex flex-wrap gap-4">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.96 }}>
              <Link
                to="/signup"
                className="btn-glow inline-flex items-center gap-2.5 text-white bg-gradient-to-r from-blue-dark via-blue to-blue-light px-8 py-4 rounded-2xl shadow-xl font-bold"
              >
                Start Free Account <ArrowRight size={17} />
              </Link>
            </motion.div>
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 text-ink font-bold px-8 py-4 rounded-2xl border border-slate-200 bg-white shadow-sm hover:bg-slate-50 transition-colors"
              >
                Login Console
              </Link>
            </motion.div>
          </div>
        </motion.div>

        {/* Right — Form Card */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-6 card-glow-wrap rounded-[2.5rem]"
        >
          <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 md:p-10 shadow-sm">
            <h3 className="text-2xl font-heading font-extrabold text-ink mb-6">Inquire For Demo</h3>
            <AnimatePresence mode="wait">
              {!submitted ? (
                <motion.form key="form" onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1.5">Your Name</label>
                    <input type="text" required placeholder="Prof. John Doe" value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-blue focus:ring-2 focus:ring-blue/20 outline-none text-sm font-medium text-ink transition-all" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1.5">Institution Email</label>
                    <input type="email" required placeholder="john@university.edu" value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-blue focus:ring-2 focus:ring-blue/20 outline-none text-sm font-medium text-ink transition-all" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1.5">Message</label>
                    <textarea required rows={3} placeholder="Tell us about your college requirements..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-blue focus:ring-2 focus:ring-blue/20 outline-none text-sm font-medium text-ink transition-all resize-none" />
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full inline-flex items-center justify-center gap-2 text-white bg-gradient-to-r from-blue-dark via-blue to-blue-light px-6 py-4 rounded-xl shadow-lg font-bold btn-glow disabled:opacity-50"
                  >
                    {isSubmitting ? <><RefreshCw size={16} className="animate-spin" /> Sending...</> : <><Send size={16} /> Submit Demo Inquiry</>}
                  </motion.button>
                </motion.form>
              ) : (
                <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center py-10 text-center"
                >
                  <div className="w-16 h-16 rounded-full bg-success/15 flex items-center justify-center text-success mb-4 shadow-lg">
                    <Check size={32} strokeWidth={3} />
                  </div>
                  <h4 className="text-xl font-heading font-extrabold text-ink mb-2">Request Received!</h4>
                  <p className="text-xs text-ink-soft max-w-xs font-medium">A Fabsence specialist will reach out to your email shortly.</p>
                  <button onClick={() => setSubmitted(false)} className="mt-6 text-xs font-bold text-blue hover:text-blue-dark transition-colors">Send another message</button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

/* ─────────────────────────────────────────────────────────────
   FOOTER (5 Nav Links)
─────────────────────────────────────────────────────────────── */
function Footer() {
  const navLinks = [
    { href: '#hero', label: 'Home' },
    { href: '#features', label: 'Features' },
    { href: '#about', label: 'About' },
    { href: '#fabsence-overview', label: 'Fabsence' },
    { href: '#contact', label: 'Contacts' },
  ]

  return (
    <footer className="border-t border-slate-200/60 bg-white/60 backdrop-blur-md px-6 md:px-10 py-14">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-dark to-blue flex items-center justify-center shadow shadow-blue/20">
            <span className="text-white font-heading font-extrabold text-lg">F</span>
          </div>
          <span className="font-heading font-extrabold text-xl fabsence-glow-text">Fabsence</span>
        </Link>

        <div className="flex flex-wrap items-center gap-6 text-sm font-semibold text-ink-soft">
          {navLinks.map(({ href, label }) => (
            <a key={href} href={href} className="hover:text-blue transition-colors">{label}</a>
          ))}
        </div>

        <div className="flex items-center gap-4 text-ink-soft">
          <a href="#" className="w-9 h-9 rounded-full bg-slate-100 hover:bg-blue/10 hover:text-blue flex items-center justify-center transition-all"><Twitter size={15} /></a>
          <a href="#" className="w-9 h-9 rounded-full bg-slate-100 hover:bg-blue/10 hover:text-blue flex items-center justify-center transition-all"><Linkedin size={15} /></a>
          <a href="#" className="w-9 h-9 rounded-full bg-slate-100 hover:bg-blue/10 hover:text-blue flex items-center justify-center transition-all"><Github size={15} /></a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto border-t border-slate-200/60 mt-10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-xs text-ink-soft/70 font-semibold uppercase tracking-wider">
          © {new Date().getFullYear()} Fabsence · Smart Education Ecosystem · Team Fab Four
        </p>
        <div className="flex gap-4 text-[11px] font-bold text-ink-soft/60 uppercase tracking-widest">
          <a href="#" className="hover:text-blue transition-colors">Privacy Policy</a>
          <span>·</span>
          <a href="#" className="hover:text-blue transition-colors">Terms of Service</a>
        </div>
      </div>
    </footer>
  )
}

/* ─────────────────────────────────────────────────────────────
   ROOT COMPONENT EXPORT
─────────────────────────────────────────────────────────────── */
export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 text-ink overflow-x-hidden select-none">
      <StyleInjector />
      <Navbar />
      <Hero />
      <OverviewSection />
      <FeaturesSection />
      <AIScannerDemo />
      <AboutSection />
      <ContactCTA />
      <Footer />
    </div>
  )
}