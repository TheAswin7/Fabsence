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
import logoImage from '../../assets/images/logo.png'

import classroomScanImage from '../../assets/images/classroom_face_scan_demo.png'
import dashboardPreviewImage from '../../assets/images/ai_attendance_dashboard_preview.png'
import laptopDashboardImage from '../../assets/images/fabsence_dashboard_laptop.png'
import multiDeviceMockupImage from '../../assets/images/fabsence_multi_device_mockup.png'

/* ─────────────────────────────────────────────────────────────
   GLOBAL STYLES & FUTURISTIC BLUE NEON LIGHTING EFFECTS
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
        50%       { transform: translateY(-22px) scale(1.1); opacity: 0.75; }
      }
      @keyframes fabsence-glow-revolve {
        0%   { background-position: 0% 50%; }
        50%  { background-position: 100% 50%; }
        100% { background-position: 0% 50%; }
      }
      @keyframes btn-pulse {
        0%, 100% { box-shadow: 0 0 0 0 rgba(37,99,235,0.4); }
        50%       { box-shadow: 0 0 28px 8px rgba(37,99,235,0.6); }
      }
      @keyframes bar-fluctuate-1 {
        0%, 100% { transform: scaleY(1); }
        50%      { transform: scaleY(1.06); }
      }
      @keyframes bar-fluctuate-2 {
        0%, 100% { transform: scaleY(1); }
        50%      { transform: scaleY(0.94); }
      }
      @keyframes reticle-pulse {
        0%, 100% { box-shadow: 0 0 15px rgba(56, 189, 248, 0.6), inset 0 0 15px rgba(56, 189, 248, 0.3); }
        50%      { box-shadow: 0 0 30px rgba(56, 189, 248, 0.9), inset 0 0 25px rgba(56, 189, 248, 0.5); }
      }

      .animate-bar-1 { animation: bar-fluctuate-1 3.5s ease-in-out infinite; transform-origin: bottom; }
      .animate-bar-2 { animation: bar-fluctuate-2 4.2s ease-in-out infinite; transform-origin: bottom; }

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

      /* Premium Futuristic Blue Neon Glow Wrapper */
      .card-glow-wrap {
        position: relative;
        isolation: isolate;
        transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.4s ease;
      }
      .card-glow-wrap::before {
        content: '';
        position: absolute;
        inset: -6px;
        border-radius: inherit;
        background: radial-gradient(ellipse at center, rgba(59, 130, 246, 0.35) 0%, rgba(96, 165, 250, 0.15) 50%, transparent 75%);
        z-index: -2;
        opacity: 0.6;
        filter: blur(20px);
        transition: opacity 0.4s ease, filter 0.4s ease, transform 0.4s ease;
        pointer-events: none;
      }
      /* Subtle Blue Light Trail Underneath */
      .card-glow-wrap::after {
        content: '';
        position: absolute;
        bottom: -5px;
        left: 12%;
        right: 12%;
        height: 8px;
        border-radius: 9999px;
        background: linear-gradient(90deg, transparent, #3b82f6, #60a5fa, #2563eb, transparent);
        filter: blur(10px);
        opacity: 0.3;
        z-index: -1;
        transition: opacity 0.4s ease, transform 0.4s ease;
        pointer-events: none;
      }
      .card-glow-wrap:hover {
        transform: translateY(-7px) scale(1.02);
      }
      .card-glow-wrap:hover::before {
        opacity: 1;
        filter: blur(28px);
        transform: scale(1.03);
      }
      .card-glow-wrap:hover::after {
        opacity: 0.95;
        transform: scaleX(1.12);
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
        background: rgba(255, 255, 255, 0.88);
        backdrop-filter: blur(24px);
        -webkit-backdrop-filter: blur(24px);
        border: 1px solid rgba(255, 255, 255, 0.95);
        box-shadow: 0 10px 40px -10px rgba(37, 99, 235, 0.14);
      }
      .glass-blue-panel {
        background: rgba(15, 23, 42, 0.82);
        backdrop-filter: blur(24px);
        -webkit-backdrop-filter: blur(24px);
        border: 1px solid rgba(59, 130, 246, 0.35);
        box-shadow: 0 20px 50px -10px rgba(37, 99, 235, 0.3), inset 0 1px 1px rgba(255, 255, 255, 0.15);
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
      <div className="absolute top-0 left-1/4 w-[28rem] sm:w-[45rem] lg:w-[50rem] h-[28rem] sm:h-[45rem] lg:h-[50rem] bg-blue/15 rounded-full blur-[140px] animate-[float-orb_10s_infinite_ease-in-out]" />
      <div className="absolute top-1/2 right-0 w-[24rem] sm:w-[38rem] lg:w-[42rem] h-[24rem] sm:h-[38rem] lg:h-[42rem] bg-blue-light/20 rounded-full blur-[130px] animate-[float-orb_14s_infinite_ease-in-out]" />
      <div className="absolute bottom-0 left-0 w-[22rem] sm:w-[34rem] lg:w-[38rem] h-[22rem] sm:h-[34rem] lg:h-[38rem] bg-blue-dark/10 rounded-full blur-[120px] animate-[float-orb_12s_infinite_ease-in-out]" />
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   TOP NAVBAR (Clean, Responsive Desktop + Mobile Hamburger Menu)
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
        ? 'bg-white/80 backdrop-blur-2xl border-b border-blue/15 shadow-lg shadow-blue/5 py-3' 
        : 'bg-transparent py-4 sm:py-5'
    }`}>
      <div className="max-w-7xl mx-auto px-6 md:px-10 flex items-center justify-between">
        {/* Brand Logo with Glow */}
        <Link to="/" className="flex items-center gap-1 group">
          <img src={logoImage} alt="Fabsence Logo" className="w-24 h-20" />
          <span className="text-2xl font-heading font-extrabold fabsence-glow-text tracking-tight">Fabsence</span>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-7 lg:gap-9 text-sm font-semibold text-ink-soft">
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

        {/* Desktop CTA Action Buttons */}
        <div className="hidden md:flex items-center gap-3 lg:gap-4">
          <Link 
            to="/login" 
            className="text-sm font-semibold text-ink hover:text-blue px-3.5 py-2 transition duration-300"
          >
            Login
          </Link>
          <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
            <Link 
              to="/signup" 
              className="btn-glow text-sm font-bold text-white bg-gradient-to-r from-blue-dark via-blue to-blue-light px-5 lg:px-6 py-2.5 rounded-xl shadow-lg shadow-blue/25 flex items-center gap-2"
            >
              <Sparkles size={15} /> Get Started
            </Link>
          </motion.div>
        </div>

        {/* Mobile Hamburger Button */}
        <button 
          className="md:hidden w-10 h-10 flex items-center justify-center text-ink rounded-xl bg-blue/5 border border-blue/15 hover:bg-blue/10 transition-colors" 
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Toggle Navigation Menu"
        >
          {menuOpen ? <X size={22} className="text-blue" /> : <Menu size={22} className="text-ink" />}
        </button>
      </div>

      {/* Mobile Animated Drawer Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="md:hidden overflow-hidden bg-white/95 backdrop-blur-2xl border-b border-blue/15 shadow-2xl px-6 py-5"
          >
            <div className="flex flex-col gap-3">
              {navLinks.map(({ href, label }) => (
                <a 
                  key={href} 
                  href={href} 
                  onClick={() => setMenuOpen(false)} 
                  className="text-base font-semibold text-ink hover:text-blue py-2 border-b border-slate-100 flex items-center justify-between"
                >
                  <span>{label}</span>
                  <ArrowRight size={14} className="text-slate-400" />
                </a>
              ))}
              <div className="flex flex-col sm:flex-row gap-3 pt-3">
                <Link 
                  to="/login" 
                  onClick={() => setMenuOpen(false)} 
                  className="w-full text-center text-sm font-semibold text-ink bg-slate-100 py-3 rounded-xl border border-slate-200"
                >
                  Login
                </Link>
                <Link 
                  to="/signup" 
                  onClick={() => setMenuOpen(false)} 
                  className="w-full text-center text-sm font-bold text-white bg-gradient-to-r from-blue-dark via-blue to-blue-light py-3 rounded-xl shadow-md flex items-center justify-center gap-2"
                >
                  <Sparkles size={15} /> Get Started Free
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

/* ─────────────────────────────────────────────────────────────
   HERO SECTION (Fabsence Title + Responsive Multi-device Mockup)
─────────────────────────────────────────────────────────────── */
function Hero() {
  const containerRef = useRef(null)
  const [coords, setCoords] = useState({ x: 0, y: 0 })
  const [hovered, setHovered] = useState(false)

  const { scrollY } = useScroll()
  const heroY = useTransform(scrollY, [0, 500], [0, 60])

  const handleMouseMove = (e) => {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    setCoords({ x, y })
  }

  const transformStyle = hovered
    ? {
        transform: `perspective(1000px) rotateY(${coords.x * 20}deg) rotateX(${coords.y * -20}deg) translateZ(15px)`,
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
      className="relative pt-32 sm:pt-36 pb-20 sm:pb-24 px-4 sm:px-6 md:px-10 max-w-7xl mx-auto overflow-visible select-none"
    >
      <AmbientBg />

      <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Headline Column */}
        <motion.div 
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left"
        >
          <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-bold tracking-widest uppercase text-blue bg-blue/10 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full mb-5 sm:mb-6 w-fit border border-blue/20 shadow-sm">
            <Sparkles size={14} className="text-blue animate-pulse" />
            Smart University Attendance Ecosystem
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-heading font-extrabold text-ink leading-[1.08] mb-5 sm:mb-6">
            <span className="fabsence-glow-text text-5xl sm:text-6xl md:text-7xl lg:text-8xl block mb-1">
              Fabsence
            </span>
            <span className="text-lg sm:text-xl md:text-2xl font-semibold text-slate-500 block mt-2">
              Auto Classroom Attendance System
            </span>
          </h1>

          <p className="text-ink-soft text-sm sm:text-base md:text-lg leading-relaxed mb-8 max-w-xl font-medium">
            Transform manual roll calls into automated face recognition check-ins. Lecturers capture the classroom frame — Fabsence recognizes every student in real time.
          </p>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-3.5 sm:gap-4 w-full sm:w-auto">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.96 }} className="w-full sm:w-auto">
              <Link 
                to="/signup" 
                className="btn-glow w-full sm:w-auto inline-flex items-center justify-center gap-2.5 text-white bg-gradient-to-r from-blue-dark via-blue to-blue-light px-8 py-3.5 sm:py-4 rounded-2xl shadow-xl font-bold text-base"
              >
                Get Started Free <ArrowRight size={18} />
              </Link>
            </motion.div>
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} className="w-full sm:w-auto">
              <Link 
                to="/login" 
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-ink font-bold px-8 py-3.5 sm:py-4 rounded-2xl border border-slate-200 bg-white/80 hover:bg-slate-50 transition-all text-base shadow-sm"
              >
                Login Console
              </Link>
            </motion.div>
          </div>
        </motion.div>

        {/* Right Multi-device Laptop/Tablet/Mobile Mockup */}
        <div className="lg:col-span-6 perspective-1000 relative flex justify-center items-center w-full">
          <motion.div 
            style={{ ...transformStyle, y: heroY }}
            className="w-full max-w-[540px] preserve-3d cursor-pointer card-glow-wrap rounded-[2rem] sm:rounded-[2.5rem]"
          >
            <div className="relative rounded-[2rem] sm:rounded-[2.5rem] overflow-hidden bg-white/60 border border-white/80 backdrop-blur-xl p-3 sm:p-4 shadow-2xl">
              <div className="relative rounded-2xl overflow-hidden bg-gradient-to-b from-blue/5 to-blue/15 p-2">
                <img 
                  src={multiDeviceMockupImage} 
                  alt="Fabsence Laptop, Tablet, Mobile Mockup"
                  className="w-full h-auto object-contain rounded-xl shadow-lg transition-transform duration-500 group-hover:scale-105"
                />
                
                <div className="absolute top-3 left-3 sm:top-4 sm:left-4 flex items-center gap-1.5 sm:gap-2 bg-white/90 backdrop-blur-md px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full shadow-md border border-slate-100">
                  <Monitor size={14} className="text-blue" />
                  <span className="text-[10px] sm:text-[11px] font-bold text-ink">Desktop Portal</span>
                </div>
                <div className="absolute bottom-4 right-3 sm:bottom-6 sm:right-4 flex items-center gap-1.5 sm:gap-2 bg-slate-900/90 text-white backdrop-blur-md px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full shadow-md border border-slate-700">
                  <Smartphone size={14} className="text-emerald-400" />
                  <span className="text-[10px] sm:text-[11px] font-bold">Mobile Scanner</span>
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
   SECOND SCROLL: FABSENCE ANALYTICS CARD & OVERVIEW
─────────────────────────────────────────────────────────────── */
function DashboardAnalyticsCard() {
  const attendanceBars = [
    { day: 'Mon', pct: 88, fluctuateClass: 'animate-bar-1' },
    { day: 'Tue', pct: 72, fluctuateClass: 'animate-bar-2' },
    { day: 'Wed', pct: 96, fluctuateClass: 'animate-bar-1' },
    { day: 'Thu', pct: 84, fluctuateClass: 'animate-bar-2' },
    { day: 'Fri', pct: 98, fluctuateClass: 'animate-bar-1' },
    { day: 'Sat', pct: 68, fluctuateClass: 'animate-bar-2' },
    { day: 'Sun', pct: 92, fluctuateClass: 'animate-bar-1' },
  ]

  const verifiedStudents = [
    { name: 'Ethan Parker', dept: 'CSE Sem 6', status: 'Verified', time: 'Just now' },
    { name: 'Olivia Carter', dept: 'CSE Sem 6', status: 'Verified', time: 'Just now' },
    { name: 'Liam Carter', dept: 'ECE Sem 4', status: 'Verified', time: '1m ago' },
    { name: 'Emma Collins', dept: 'ME Sem 4', status: 'Verified', time: '2m ago' },
  ]

  return (
    <div className="bg-white border border-slate-100 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl p-5 sm:p-7 md:p-8 relative overflow-hidden transition-all duration-500 hover:border-blue/30">
      {/* Top Console Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-5 pb-4 border-b border-slate-100 relative z-10">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-danger/80" />
          <span className="w-2.5 h-2.5 rounded-full bg-warning/80" />
          <span className="w-2.5 h-2.5 rounded-full bg-success/80" />
          <span className="text-[11px] sm:text-xs font-mono font-bold text-ink-soft ml-1">Fabsence Live Dashboard</span>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue/10 border border-blue/20">
          <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
          <span className="text-[9px] sm:text-[10px] text-blue font-extrabold tracking-wider uppercase">AI Live Sync</span>
        </div>
      </div>

      {/* Dynamic Realistic Uneven Attendance Graph Card */}
      <div className="bg-slate-50/90 border border-slate-100 rounded-2xl p-4 sm:p-5 mb-5 shadow-inner relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs sm:text-sm font-heading font-extrabold text-ink flex items-center gap-1.5 sm:gap-2">
              <TrendingUp size={16} className="text-blue animate-pulse" /> Classroom Attendance Analytics
            </p>
            <p className="text-[11px] text-ink-soft font-medium">Real-time attendance trends & fluctuations</p>
          </div>
          <span className="text-[10px] sm:text-xs font-bold text-success bg-success/15 px-2.5 py-1 rounded-full flex items-center gap-1">
            <Sparkles size={11} /> +98.4%
          </span>
        </div>

        {/* Dynamic Uneven Bar Chart Container */}
        <div className="relative pt-4 pb-1">
          {/* Y-Axis Grid Lines */}
          <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20 border-b border-dashed border-slate-300">
            <div className="border-b border-dashed border-slate-400 w-full" />
            <div className="border-b border-dashed border-slate-400 w-full" />
            <div className="border-b border-dashed border-slate-400 w-full" />
          </div>

          <div className="flex items-end gap-1.5 sm:gap-3 h-32 sm:h-36 pt-4 px-1 justify-between relative z-10">
            {attendanceBars.map((bar, i) => (
              <div key={bar.day} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group cursor-pointer">
                {/* Floating percentage badge on hover */}
                <span className="text-[10px] font-bold text-blue bg-white shadow-sm border border-blue/20 px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-all duration-200 transform group-hover:-translate-y-1">
                  {bar.pct}%
                </span>
                
                {/* Animated fluctuating uneven bar */}
                <div className={`w-full h-full flex items-end justify-center ${bar.fluctuateClass}`}>
                  <motion.div
                    initial={{ height: 0 }}
                    whileInView={{ height: `${bar.pct}%` }}
                    viewport={{ once: false, amount: 0.2 }}
                    transition={{ delay: i * 0.08 + 0.1, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full bg-gradient-to-t from-blue-dark via-blue to-blue-light rounded-t-xl relative group-hover:brightness-110 transition-all shadow-md shadow-blue/25"
                  >
                    {/* Glowing Top Cap */}
                    <div className="absolute inset-x-0 top-0 h-1 bg-cyan-200 rounded-t-xl shadow-[0_0_8px_#38bdf8]" />
                  </motion.div>
                </div>
                <span className="text-[10px] sm:text-[11px] text-ink-soft font-bold tracking-tight">{bar.day}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Professional Verified Check-in List */}
      <div className="space-y-2.5 relative z-10">
        <div className="flex items-center justify-between mb-1">
          <p className="text-[11px] font-extrabold text-ink uppercase tracking-wider">Live Verified Check-ins</p>
          <span className="text-[10px] font-semibold text-blue bg-blue/10 px-2 py-0.5 rounded-full">4 Active</span>
        </div>

        {verifiedStudents.map((item, idx) => (
          <motion.div
            key={item.name}
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ delay: idx * 0.1 + 0.2, duration: 0.4 }}
            className="flex items-center justify-between bg-slate-50/90 border border-slate-100 p-2.5 sm:p-3 rounded-xl hover:border-blue/35 hover:bg-blue/5 transition-all duration-300"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-tr from-blue-dark to-blue text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm shadow-blue/30">
                <UserCheck size={15} />
              </div>
              <div>
                <p className="text-xs font-bold text-ink">{item.name}</p>
                <p className="text-[10px] text-ink-soft font-medium">{item.dept}</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] sm:text-[10px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full flex items-center gap-1 shadow-2xs">
                <Check size={10} strokeWidth={3} /> {item.status}
              </span>
              <span className="text-[9px] text-ink-soft/70 font-mono hidden sm:inline">{item.time}</span>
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

  const { scrollYProgress } = useScroll()
  const parallaxY = useTransform(scrollYProgress, [0.1, 0.4], [30, -30])

  return (
    <section id="fabsence-overview" className="relative py-20 sm:py-28 px-4 sm:px-6 md:px-10 max-w-7xl mx-auto border-t border-slate-200/60">
      <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        {/* Left Column — Analytics Card with Futuristic Neon Glow & Bidirectional Scroll */}
        <motion.div 
          initial={{ opacity: 0, y: 50, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          style={{ y: parallaxY }}
          className="lg:col-span-6 card-glow-wrap rounded-[2rem] sm:rounded-[2.5rem]"
        >
          <DashboardAnalyticsCard />
        </motion.div>

        {/* Right Column — Features Overview */}
        <motion.div 
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          className="lg:col-span-6 flex flex-col text-center lg:text-left items-center lg:items-start"
        >
          <span className="inline-block text-[11px] sm:text-xs font-extrabold tracking-widest uppercase text-blue bg-blue/10 px-4 py-1.5 rounded-full mb-4 w-fit border border-blue/20">
            Real-Time Analytics & Controls
          </span>
          <h2 className="text-3xl sm:text-4xl font-heading font-extrabold text-ink mb-6 leading-tight">
            Automated Attendance Engine For{' '}
            <span className="fabsence-glow-text">Modern Campuses</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
            {features.map(({ icon: Icon, title, text }) => (
              <div 
                key={title} 
                className="card-glow-wrap rounded-2xl"
              >
                <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all text-left">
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
   THIRD SCROLL: FEATURES GRID (Futuristic Blue Neon Glow)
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
    <section id="features" className="relative py-20 sm:py-28 px-4 sm:px-6 md:px-10 max-w-7xl mx-auto border-t border-slate-200/60">
      <motion.div
        initial={{ opacity: 0, y: 35 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.2 }}
        transition={{ duration: 0.6 }}
        className="text-center max-w-3xl mx-auto mb-14 sm:mb-20"
      >
        <span className="inline-block text-[11px] sm:text-xs font-extrabold tracking-widest uppercase text-blue bg-blue/10 px-4 py-1.5 rounded-full mb-4 border border-blue/20">
          Core Capabilities
        </span>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-heading font-extrabold text-ink mb-4 leading-tight">
          Everything Your College Needs
        </h2>
        <p className="text-ink-soft text-sm sm:text-base font-medium">
          Built for modern higher education — eliminating manual registers, proxy attendance, and data delays.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
        {websiteFeatures.map(({ icon: Icon, title, points }, i) => (
          <motion.div
            key={title}
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ delay: i * 0.06, duration: 0.5, type: 'spring', stiffness: 180 }}
            className="card-glow-wrap rounded-[1.5rem] sm:rounded-[1.75rem] cursor-pointer"
          >
            <div className="h-full bg-white border border-slate-100/90 rounded-[1.5rem] sm:rounded-[1.75rem] p-6 sm:p-7 shadow-sm hover:shadow-xl hover:border-blue/30 transition-all duration-300 relative overflow-hidden group">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-dark via-blue to-blue-light p-2.5 flex items-center justify-center text-white mb-5 shadow-md shadow-blue/25 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 w-fit">
                <Icon size={22} />
              </div>

              <h3 className="text-lg font-heading font-extrabold text-ink mb-3.5 group-hover:text-blue transition-colors">
                {title}
              </h3>

              <ul className="space-y-2">
                {points.map((pt) => (
                  <li key={pt} className="flex items-center gap-2.5 text-xs sm:text-sm text-ink-soft font-medium">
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
   FOURTH SCROLL: AI SCANNER DEMO (Sequential Face Recognition)
─────────────────────────────────────────────────────────────── */
const SCANNER_STUDENTS = [
  { id: 1, name: 'Olivia Carter', gender: 'Female', dept: 'CSE Sem 6', box: { top: '59%', left: '7%', width: '13%', height: '26%' } },
  { id: 2, name: 'Ethan Parker', gender: 'Male', dept: 'CSE Sem 6', box: { top: '58%', left: '21%', width: '12%', height: '24%' } },
  { id: 3, name: 'Emma Collins', gender: 'Female', dept: 'ECE Sem 4', box: { top: '58%', left: '32%', width: '12%', height: '24%' } },
  { id: 4, name: 'Liam Carter', gender: 'Male', dept: 'ME Sem 6', box: { top: '56%', left: '42%', width: '11%', height: '22%' } },
  { id: 5, name: 'Sophia Walker', gender: 'Female', dept: 'CSE Sem 4', box: { top: '52%', left: '25%', width: '10%', height: '20%' } },
  { id: 6, name: 'Noah Bennett', gender: 'Male', dept: 'EEE Sem 6', box: { top: '52%', left: '17%', width: '10%', height: '20%' } },
]

function AIScannerDemo() {
  const [isScanning, setIsScanning] = useState(true)
  const [scanIndex, setScanIndex] = useState(0)

  useEffect(() => {
    if (!isScanning) return
    const timer = setInterval(() => {
      setScanIndex((prev) => (prev + 1) % (SCANNER_STUDENTS.length + 1))
    }, 1400)
    return () => clearInterval(timer)
  }, [isScanning])

  const verifiedList = SCANNER_STUDENTS.slice(0, scanIndex)
  const activeStudent = scanIndex > 0 && scanIndex <= SCANNER_STUDENTS.length ? SCANNER_STUDENTS[scanIndex - 1] : null

  return (
    <section id="scanner-demo" className="relative py-20 sm:py-28 px-4 sm:px-6 md:px-10 max-w-7xl mx-auto border-t border-slate-200/60">
      <motion.div
        initial={{ opacity: 0, y: 35 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.2 }}
        transition={{ duration: 0.6 }}
        className="text-center max-w-3xl mx-auto mb-14 sm:mb-16"
      >
        <span className="inline-block text-[11px] sm:text-xs font-extrabold tracking-widest uppercase text-blue bg-blue/10 px-4 py-1.5 rounded-full mb-4 border border-blue/20">
          Smart Automatic Scanning
        </span>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-heading font-extrabold mb-4 sm:mb-5 leading-tight">
          Lecturer Scans Classroom.{' '}
          <span className="fabsence-glow-text">
            Attendance Marked Automatically.
          </span>
        </h2>
        <p className="text-ink-soft text-sm sm:text-base md:text-lg font-medium">
          Stand at the podium, capture the classroom frame — Fabsence detects faces and logs attendance instantly.
        </p>
      </motion.div>

      <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Viewfinder Column — Blue AI Theme Camera Frame */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          className="lg:col-span-7 card-glow-wrap rounded-[2rem] sm:rounded-[2.5rem]"
        >
          <div className="glass-blue-panel rounded-[2rem] sm:rounded-[2.5rem] p-4 sm:p-5 md:p-6 shadow-2xl relative overflow-hidden border border-blue-500/40">
            {/* Corner Tech Brackets */}
            <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-blue-400 opacity-75" />
            <div className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-blue-400 opacity-75" />
            <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-blue-400 opacity-75" />
            <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-blue-400 opacity-75" />

            <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-blue-500/20">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-500/20 border border-blue-400/40 flex items-center justify-center text-cyan-300 shrink-0 shadow-[0_0_12px_rgba(56,189,248,0.4)]">
                  <Camera size={16} />
                </div>
                <div>
                  <p className="text-white font-bold text-xs flex items-center gap-1.5">
                    Podium AI Live Camera View
                  </p>
                  <p className="text-[10px] text-blue-300/80 font-medium">CSE 301 · Lecture Hall 4B</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => { setIsScanning(p => !p); setScanIndex(0) }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white text-[11px] font-bold shadow-lg shadow-blue-500/30 border border-blue-300/30 transition-all"
                >
                  {isScanning ? <Pause size={12} /> : <Play size={12} />}
                  {isScanning ? 'Pause' : 'Resume'}
                </button>
                <span className="text-[10px] text-cyan-300 font-mono bg-blue-950/80 border border-cyan-500/40 px-2.5 py-1 rounded-xl flex items-center gap-1 shadow-[0_0_10px_rgba(56,189,248,0.25)]">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                  {verifiedList.length}/{SCANNER_STUDENTS.length} Verified
                </span>
              </div>
            </div>

            {/* Classroom Frame Container */}
            <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-blue-500/30 h-[280px] sm:h-[340px] md:h-[380px] shadow-inner">
              <img
                src={classroomScanImage}
                alt="Classroom face scan"
                className="w-full h-full object-cover opacity-90"
              />

              {/* Laser Scan Line */}
              {isScanning && (
                <div className="absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_18px_#38bdf8] animate-[laser-scan_3s_infinite_linear] pointer-events-none" />
              )}

              {/* Sequential Face Bounding Boxes */}
              {SCANNER_STUDENTS.map((s, idx) => {
                const isVerified = idx < scanIndex
                const isActive = activeStudent && activeStudent.id === s.id

                if (!isVerified && !isActive) return null

                return (
                  <motion.div
                    key={s.name}
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.35, type: 'spring' }}
                    className="absolute pointer-events-none z-20"
                    style={s.box}
                  >
                    <div className="relative w-full h-full">
                      {/* Detection Bounding Box */}
                      <div 
                        className={`absolute inset-0 rounded-lg border-2 transition-all duration-300 ${
                          isActive 
                            ? 'border-cyan-300 bg-cyan-400/20 animate-[reticle-pulse_1.2s_infinite]'
                            : 'border-emerald-400 bg-emerald-500/15 shadow-[0_0_16px_rgba(52,211,153,0.6)]'
                        }`}
                      />

                      {/* Corner Target Markers */}
                      <div className="absolute -top-1 -left-1 w-2 h-2 border-t-2 border-l-2 border-white" />
                      <div className="absolute -top-1 -right-1 w-2 h-2 border-t-2 border-r-2 border-white" />
                      <div className="absolute -bottom-1 -left-1 w-2 h-2 border-b-2 border-l-2 border-white" />
                      <div className="absolute -bottom-1 -right-1 w-2 h-2 border-b-2 border-r-2 border-white" />

                      {/* Verified Student Name Tag */}
                      <motion.div 
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`absolute -bottom-7 sm:-bottom-8 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-md text-[9px] sm:text-[10px] font-extrabold whitespace-nowrap flex items-center gap-1 shadow-lg border backdrop-blur-md ${
                          isActive 
                            ? 'bg-cyan-500 text-slate-950 border-cyan-300 shadow-[0_0_12px_#38bdf8]' 
                            : 'bg-emerald-500 text-slate-950 border-emerald-300'
                        }`}
                      >
                        <Check size={11} strokeWidth={3} /> {s.name}
                      </motion.div>
                    </div>
                  </motion.div>
                )
              })}
            </div>

            {/* Verified Student Pill Chips */}
            <div className="mt-3.5 flex flex-wrap gap-1.5">
              {SCANNER_STUDENTS.map((f, i) => {
                const isVerified = i < scanIndex
                return (
                  <span 
                    key={f.name} 
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border transition-all duration-300 ${
                      isVerified 
                        ? 'bg-blue-900/80 border-cyan-400/60 text-cyan-200 shadow-[0_0_10px_rgba(56,189,248,0.2)]' 
                        : 'bg-slate-900/60 border-slate-700/60 text-slate-400'
                    }`}
                  >
                    {isVerified ? '✓ ' : ''}{f.name}
                  </span>
                )
              })}
            </div>
          </div>
        </motion.div>

        {/* Podium Method Bulletins */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          className="lg:col-span-5 flex flex-col gap-3.5 sm:gap-4"
        >
          <h3 className="text-xl sm:text-2xl font-heading font-extrabold text-ink mb-1 text-center lg:text-left">
            The Podium Scan Workflow
          </h3>

          {[
            { step: '01', title: 'Podium Setup', text: 'Instructor logs into Fabsence portal on laptop or smartphone at the podium.' },
            { step: '02', title: 'Classroom Frame Capture', text: 'Direct camera toward the hall — high-res AI frame captures all seats.' },
            { step: '03', title: 'Real-Time Face Match', text: 'Neural vision engine matches biometric facial features in milliseconds.' },
            { step: '04', title: 'Instant Register Sync', text: 'Attendance is locked into institutional database with zero proxy possibility.' },
          ].map(({ step, title, text }) => (
            <div key={step} className="card-glow-wrap rounded-2xl">
              <div className="bg-white border border-slate-100 p-3.5 sm:p-4 rounded-2xl shadow-sm flex items-start gap-3.5 hover:border-blue/20 transition-colors">
                <span className="text-xs sm:text-sm font-extrabold text-blue bg-blue/10 px-2.5 py-1 rounded-xl shrink-0">
                  {step}
                </span>
                <div>
                  <h4 className="text-xs sm:text-sm font-heading font-bold text-ink mb-0.5">{title}</h4>
                  <p className="text-[11px] sm:text-xs text-ink-soft font-medium leading-relaxed">{text}</p>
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
   FIFTH SCROLL: ABOUT SECTION (Dashboard Showcase Blue Theme)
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
    <section id="about" className="py-20 sm:py-28 px-4 sm:px-6 md:px-10 max-w-7xl mx-auto border-t border-slate-200/60">
      <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        {/* Blue Theme Glassmorphism Dashboard Preview Card */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          className="lg:col-span-6 card-glow-wrap rounded-[2rem] sm:rounded-[2.5rem]"
        >
          <div className="glass-blue-panel p-2.5 sm:p-3.5 rounded-[2rem] sm:rounded-[2.5rem] border border-blue-500/35 shadow-[0_0_50px_rgba(37,99,235,0.25)] relative overflow-hidden group cursor-pointer">
            <div className="relative rounded-2xl overflow-hidden">
              <img
                src={dashboardPreviewImage}
                alt="Fabsence Platform UI"
                className="w-full h-[280px] sm:h-[360px] md:h-[420px] object-cover group-hover:scale-105 transition-transform duration-700 brightness-105 contrast-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/40 to-transparent p-6 sm:p-8 flex flex-col justify-end">
                <span className="fabsence-glow-text font-heading font-extrabold text-xl sm:text-2xl mb-1">Fabsence Ecosystem</span>
                <p className="text-xs text-blue-100/90 leading-relaxed max-w-sm font-medium">
                  Transforming classroom attendance management for modern educational institutions worldwide.
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Features Icon Grid */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          className="lg:col-span-6 flex flex-col text-center lg:text-left items-center lg:items-start"
        >
          <span className="inline-block text-[11px] sm:text-xs font-extrabold tracking-widest uppercase text-blue bg-blue/10 px-4 py-1.5 rounded-full mb-4 border border-blue/20">
            About Fabsence
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-heading font-extrabold mb-6 leading-tight">
            Designed for Modern Lecturers &{' '}
            <span className="fabsence-glow-text">Higher Education</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 w-full">
            {aboutFeatures.map(({ icon: Icon, text }, i) => (
              <motion.div
                key={text}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.2 }}
                transition={{ delay: i * 0.07, duration: 0.4 }}
                className="card-glow-wrap rounded-2xl cursor-pointer"
              >
                <div className="flex items-center gap-3 p-3.5 sm:p-4 bg-white border border-slate-100 rounded-2xl hover:border-blue/30 hover:shadow-lg transition-all text-left group">
                  <div className="w-9 h-9 rounded-xl bg-blue/10 text-blue flex items-center justify-center shrink-0 group-hover:bg-blue group-hover:text-white transition-colors shadow-sm">
                    <Icon size={17} />
                  </div>
                  <span className="text-xs sm:text-sm text-ink font-semibold leading-snug group-hover:text-blue transition-colors">{text}</span>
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
   SIXTH SCROLL: CONTACT CTA (Clean Form + Interactive Buttons)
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
    <section id="contact" className="py-20 sm:py-28 px-4 sm:px-6 md:px-10 max-w-7xl mx-auto border-t border-slate-200/60">
      <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-center">
        {/* Left */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-6 flex flex-col text-center lg:text-left items-center lg:items-start"
        >
          <span className="inline-block text-[11px] sm:text-xs font-extrabold tracking-widest uppercase text-blue bg-blue/10 px-4 py-1.5 rounded-full mb-4 w-fit border border-blue/20">
            Get In Touch
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-heading font-extrabold text-ink mb-4 sm:mb-5 leading-tight">
            Ready to Modernize Your Lecture Portal?
          </h2>
          <p className="text-ink-soft text-sm sm:text-base mb-8 font-medium">
            Join institutions moving beyond physical registers. Schedule a demo or start your free account today.
          </p>
          <div className="flex flex-col sm:flex-row items-center gap-3.5 sm:gap-4 w-full sm:w-auto">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.96 }} className="w-full sm:w-auto">
              <Link
                to="/signup"
                className="btn-glow w-full sm:w-auto inline-flex items-center justify-center gap-2.5 text-white bg-gradient-to-r from-blue-dark via-blue to-blue-light px-8 py-3.5 sm:py-4 rounded-2xl shadow-xl font-bold"
              >
                Start Free Account <ArrowRight size={17} />
              </Link>
            </motion.div>
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} className="w-full sm:w-auto">
              <Link
                to="/login"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-ink font-bold px-8 py-3.5 sm:py-4 rounded-2xl border border-slate-200 bg-white shadow-sm hover:bg-slate-50 transition-colors"
              >
                Login Console
              </Link>
            </motion.div>
          </div>
        </motion.div>

        {/* Right Form Card */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-6 card-glow-wrap rounded-[2rem] sm:rounded-[2.5rem]"
        >
          <div className="bg-white border border-slate-100 rounded-[2rem] sm:rounded-[2.5rem] p-6 sm:p-8 md:p-10 shadow-sm">
            <h3 className="text-xl sm:text-2xl font-heading font-extrabold text-ink mb-5 text-center sm:text-left">Inquire For Demo</h3>
            <AnimatePresence mode="wait">
              {!submitted ? (
                <motion.form key="form" onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-[11px] font-bold text-ink uppercase tracking-wider mb-1.5">Your Name</label>
                    <input type="text" required placeholder="Prof. John Doe" value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-blue focus:ring-2 focus:ring-blue/20 outline-none text-sm font-medium text-ink transition-all" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-ink uppercase tracking-wider mb-1.5">Institution Email</label>
                    <input type="email" required placeholder="john@university.edu" value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-blue focus:ring-2 focus:ring-blue/20 outline-none text-sm font-medium text-ink transition-all" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-ink uppercase tracking-wider mb-1.5">Message</label>
                    <textarea required rows={3} placeholder="Tell us about your college requirements..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-blue focus:ring-2 focus:ring-blue/20 outline-none text-sm font-medium text-ink transition-all resize-none" />
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full inline-flex items-center justify-center gap-2 text-white bg-gradient-to-r from-blue-dark via-blue to-blue-light px-6 py-3.5 sm:py-4 rounded-xl shadow-lg font-bold btn-glow disabled:opacity-50"
                  >
                    {isSubmitting ? <><RefreshCw size={16} className="animate-spin" /> Sending...</> : <><Send size={16} /> Submit Demo Inquiry</>}
                  </motion.button>
                </motion.form>
              ) : (
                <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center py-8 text-center"
                >
                  <div className="w-14 h-14 rounded-full bg-success/15 flex items-center justify-center text-success mb-3 shadow-lg">
                    <Check size={28} strokeWidth={3} />
                  </div>
                  <h4 className="text-lg font-heading font-extrabold text-ink mb-1.5">Request Received!</h4>
                  <p className="text-xs text-ink-soft max-w-xs font-medium">A Fabsence specialist will reach out to your email shortly.</p>
                  <button onClick={() => setSubmitted(false)} className="mt-5 text-xs font-bold text-blue hover:text-blue-dark transition-colors">Send another message</button>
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
   FOOTER (Clean & Responsive)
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
    <footer className="border-t border-slate-200/60 bg-white/60 backdrop-blur-md px-4 sm:px-6 md:px-10 py-12 sm:py-14">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 sm:gap-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-dark to-blue flex items-center justify-center shadow shadow-blue/20">
            <span className="text-white font-heading font-extrabold text-lg">F</span>
          </div>
          <span className="font-heading font-extrabold text-xl fabsence-glow-text">Fabsence</span>
        </Link>

        <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-6 text-xs sm:text-sm font-semibold text-ink-soft">
          {navLinks.map(({ href, label }) => (
            <a key={href} href={href} className="hover:text-blue transition-colors">{label}</a>
          ))}
        </div>

        <div className="flex items-center gap-3 text-ink-soft">
          <a href="#" className="w-9 h-9 rounded-full bg-slate-100 hover:bg-blue/10 hover:text-blue flex items-center justify-center transition-all"><Twitter size={15} /></a>
          <a href="#" className="w-9 h-9 rounded-full bg-slate-100 hover:bg-blue/10 hover:text-blue flex items-center justify-center transition-all"><Linkedin size={15} /></a>
          <a href="#" className="w-9 h-9 rounded-full bg-slate-100 hover:bg-blue/10 hover:text-blue flex items-center justify-center transition-all"><Github size={15} /></a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto border-t border-slate-200/60 mt-8 sm:mt-10 pt-6 sm:pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
        <p className="text-[11px] sm:text-xs text-ink-soft/70 font-semibold uppercase tracking-wider">
          © {new Date().getFullYear()} Fabsence · Smart Education Ecosystem · Team Fab Four
        </p>
        <div className="flex gap-4 text-[10px] sm:text-[11px] font-bold text-ink-soft/60 uppercase tracking-widest">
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