import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts'
import {
  Users, ShieldCheck, CalendarCheck, BarChart3, Building2, FileDown,
  ArrowRight, CheckCircle2, TrendingUp, Menu, X, Twitter, Linkedin, Github,
  Sparkles, Cpu, Camera, Check, RefreshCw, Send, Scan, Eye, UserCheck, Play, Pause
} from 'lucide-react'

import classroomScanImage from '../../assets/images/classroom_face_scan_demo.png'
import dashboardPreviewImage from '../../assets/images/ai_attendance_dashboard_preview.png'

// Custom CSS styles for glowing backdrops, 3D tilt, scanning laser, and scroll parallax
function StyleInjector() {
  return (
    <style dangerouslySetInnerHTML={{ __html: `
      @keyframes laser-scan {
        0% { top: 0%; opacity: 0.8; }
        50% { opacity: 1; }
        100% { top: 100%; opacity: 0.8; }
      }
      @keyframes float-glow {
        0%, 100% { transform: translateY(0px) scale(1); opacity: 0.4; }
        50% { transform: translateY(-15px) scale(1.05); opacity: 0.7; }
      }
      @keyframes pulse-ring {
        0% { transform: scale(0.95); opacity: 0.5; }
        50% { transform: scale(1.1); opacity: 0.9; }
        100% { transform: scale(0.95); opacity: 0.5; }
      }
      .blue-glow-box {
        position: relative;
      }
      .blue-glow-box::before {
        content: '';
        position: absolute;
        inset: -2px;
        background: linear-gradient(135deg, rgba(37,99,235,0.4), rgba(96,165,250,0.2), rgba(37,99,235,0.05));
        border-radius: inherit;
        z-index: -1;
        opacity: 0.7;
        filter: blur(14px);
        transition: opacity 0.4s ease, filter 0.4s ease;
      }
      .blue-glow-box:hover::before {
        opacity: 1;
        filter: blur(20px);
      }
      .glassmorphism-card {
        background: rgba(255, 255, 255, 0.75);
        backdrop-filter: blur(24px);
        -webkit-backdrop-filter: blur(24px);
        border: 1px solid rgba(255, 255, 255, 0.9);
        box-shadow: 0 10px 40px -10px rgba(37, 99, 235, 0.12);
      }
      .glassmorphism-card-dark {
        background: rgba(15, 23, 42, 0.85);
        backdrop-filter: blur(24px);
        -webkit-backdrop-filter: blur(24px);
        border: 1px solid rgba(255, 255, 255, 0.15);
        box-shadow: 0 20px 50px -10px rgba(37, 99, 235, 0.25);
      }
      .perspective-1000 {
        perspective: 1000px;
      }
      .preserve-3d {
        transform-style: preserve-3d;
      }
    ` }} />
  )
}

function AmbientGlowBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10 bg-slate-50">
      {/* High-tech blueprint grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.2]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(37, 99, 235, 0.08) 1px, transparent 1px),
            linear-gradient(90deg, rgba(37, 99, 235, 0.08) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
        }}
      />
      {/* Dynamic ambient neon light spheres */}
      <div className="absolute top-10 left-1/4 w-[45rem] h-[45rem] bg-blue/15 rounded-full blur-[140px] mix-blend-multiply animate-[float-glow_10s_infinite_ease-in-out]" />
      <div className="absolute top-[45%] right-10 w-[40rem] h-[40rem] bg-blue-light/20 rounded-full blur-[160px] animate-[float-glow_14s_infinite_ease-in-out]" />
      <div className="absolute bottom-10 left-10 w-[35rem] h-[35rem] bg-blue-dark/10 rounded-full blur-[130px] animate-[float-glow_12s_infinite_ease-in-out]" />
    </div>
  )
}

function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
      scrolled 
        ? 'bg-white/70 backdrop-blur-2xl border-b border-blue/15 shadow-lg shadow-blue/5 py-3.5' 
        : 'bg-transparent py-5'
    }`}>
      <div className="max-w-7xl mx-auto px-6 md:px-10 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-dark via-blue to-blue-light flex items-center justify-center shadow-lg shadow-blue/30 group-hover:scale-105 transition-transform duration-300">
            <span className="text-white font-heading font-extrabold text-xl">F</span>
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-heading font-extrabold text-ink leading-tight tracking-wide">Fabsence</span>
            <span className="text-[10px] font-bold text-blue tracking-widest uppercase">Smart Attendance</span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-9 text-sm font-semibold text-ink-soft">
          <a href="#hero" className="hover:text-blue transition duration-300 relative after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[2px] after:bg-blue hover:after:w-full after:transition-all">Home</a>
          <a href="#features" className="hover:text-blue transition duration-300 relative after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[2px] after:bg-blue hover:after:w-full after:transition-all">Core Features</a>
          <a href="#scanner-demo" className="hover:text-blue transition duration-300 relative after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[2px] after:bg-blue hover:after:w-full after:transition-all">AI Scanner</a>
          <a href="#about" className="hover:text-blue transition duration-300 relative after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[2px] after:bg-blue hover:after:w-full after:transition-all">About Fabsence</a>
          <a href="#contact" className="hover:text-blue transition duration-300 relative after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[2px] after:bg-blue hover:after:w-full after:transition-all">Contact</a>
        </nav>

        <div className="hidden md:flex items-center gap-4">
          <Link to="/login" className="text-sm font-semibold text-ink hover:text-blue px-4 py-2 transition duration-300">
            Login
          </Link>
          <Link 
            to="/signup" 
            className="text-sm font-semibold text-white bg-gradient-to-r from-blue-dark via-blue to-blue-light px-6 py-2.5 rounded-xl shadow-lg shadow-blue/20 hover:shadow-xl hover:shadow-blue/30 hover:-translate-y-0.5 transition-all duration-300 flex items-center gap-2"
          >
            <Sparkles size={15} /> Get Started
          </Link>
        </div>

        <button 
          className="md:hidden w-10 h-10 flex items-center justify-center text-ink rounded-lg bg-blue/5 border border-blue/10" 
          onClick={() => setMenuOpen((o) => !o)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full inset-x-0 bg-white/95 backdrop-blur-2xl border-b border-blue/10 px-6 py-6 flex flex-col gap-4 shadow-xl"
          >
            <a href="#hero" onClick={() => setMenuOpen(false)} className="text-sm font-semibold text-ink hover:text-blue py-1.5 border-b border-slate-100">Home</a>
            <a href="#features" onClick={() => setMenuOpen(false)} className="text-sm font-semibold text-ink hover:text-blue py-1.5 border-b border-slate-100">Core Features</a>
            <a href="#scanner-demo" onClick={() => setMenuOpen(false)} className="text-sm font-semibold text-ink hover:text-blue py-1.5 border-b border-slate-100">AI Scanner</a>
            <a href="#about" onClick={() => setMenuOpen(false)} className="text-sm font-semibold text-ink hover:text-blue py-1.5 border-b border-slate-100">About Fabsence</a>
            <a href="#contact" onClick={() => setMenuOpen(false)} className="text-sm font-semibold text-ink hover:text-blue py-1.5 border-b border-slate-100">Contact</a>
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

function HeroAnalyticsCard() {
  return (
    <div className="relative bg-white/80 border border-white backdrop-blur-2xl rounded-[2.5rem] shadow-2xl p-6 md:p-8 blue-glow-box overflow-hidden">
      {/* Inner ambient light gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue/10 via-transparent to-blue-light/5 pointer-events-none" />

      {/* Console Status Bar */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-200/60 relative z-10">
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

      {/* Main Graph Card with Motion Bars */}
      <div className="bg-white/90 border border-slate-100 rounded-2xl p-5 mb-6 shadow-sm relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm font-heading font-extrabold text-ink flex items-center gap-2">
              <TrendingUp size={16} className="text-blue" /> Classroom Attendance Analytics
            </p>
            <p className="text-xs text-ink-soft font-medium">Real-time attendance rates by weekday</p>
          </div>
          <span className="text-xs font-bold text-success bg-success/15 px-3 py-1 rounded-full">
            +98.4% Present
          </span>
        </div>

        {/* Dynamic Motion Bars */}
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
                animate={{ height: `${bar.pct}%` }}
                transition={{ delay: i * 0.12 + 0.3, duration: 1.2, ease: 'easeOut' }}
                className="w-full bg-gradient-to-t from-blue-dark via-blue to-blue-light rounded-t-xl relative group-hover:scale-105 transition-transform shadow-md shadow-blue/20"
              >
                <div className="absolute inset-x-0 top-0 h-1 bg-white/60 rounded-t-xl" />
              </motion.div>
              <span className="text-xs text-ink-soft font-semibold">{bar.day}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Live Sync Stream */}
      <div className="space-y-3 relative z-10">
        <p className="text-xs font-extrabold text-ink uppercase tracking-wider">Live Face Recognition Feed</p>
        {[
          { name: 'Arjun Rajan', dept: 'CSE Sem 6', status: 'Verified', time: 'Just now' },
          { name: 'Kavya Menon', dept: 'CSE Sem 6', status: 'Verified', time: 'Just now' },
          { name: 'Meera Iyer', dept: 'ECE Sem 4', status: 'Verified', time: '1m ago' },
        ].map((item, idx) => (
          <motion.div
            key={item.name}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.15 + 0.6 }}
            className="flex items-center justify-between bg-cream-soft/60 border border-slate-100 p-3 rounded-xl hover:border-blue/30 transition-colors"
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

function Hero() {
  const containerRef = useRef(null)
  const [coords, setCoords] = useState({ x: 0, y: 0 })
  const [hovered, setHovered] = useState(false)

  const handleMouseMove = (e) => {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    setCoords({ x, y })
  }

  const transformStyle = hovered
    ? {
        transform: `perspective(1000px) rotateY(${coords.x * 18}deg) rotateX(${coords.y * -18}deg) translateZ(15px)`,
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
      <AmbientGlowBackground />

      <div className="grid lg:grid-cols-12 gap-12 items-center">
        {/* Left Headline */}
        <motion.div 
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="lg:col-span-6 flex flex-col"
        >
          <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-blue bg-blue/10 px-4 py-2 rounded-full mb-6 w-fit border border-blue/20 shadow-sm">
            <Sparkles size={14} className="text-blue animate-pulse" />
            AI-Powered Smart Face Attendance
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-extrabold text-ink leading-[1.08] mb-6">
            <span className="text-blue-dark">Fabsence</span> — Automate <br />
            Classroom Attendance <br />
            <span className="bg-gradient-to-r from-blue-dark via-blue to-blue-light bg-clip-text text-transparent">
              With Face Recognition
            </span>
          </h1>

          <p className="text-ink-soft text-lg leading-relaxed mb-9 max-w-xl font-medium">
            No more manual registers or proxy attendance. Lecturers stand at the podium, capture the classroom frame, and Fabsence automatically recognizes every student's face in real-time.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <Link 
              to="/signup" 
              className="inline-flex items-center gap-2.5 text-white bg-gradient-to-r from-blue-dark via-blue to-blue-light px-8 py-4 rounded-2xl shadow-xl shadow-blue/25 hover:shadow-2xl hover:shadow-blue/40 hover:-translate-y-1 transition-all duration-300 font-bold text-base"
            >
              Get Started Free <ArrowRight size={18} />
            </Link>
            <Link 
              to="/login" 
              className="text-ink font-bold px-8 py-4 rounded-2xl border border-slate-200 bg-white/70 hover:bg-slate-100 transition-all duration-300 text-base shadow-sm"
            >
              Login Console
            </Link>
          </div>
        </motion.div>

        {/* Right Interactive Mockup with Motion Graph */}
        <div className="lg:col-span-6 perspective-1000 relative flex justify-center items-center w-full">
          <motion.div 
            style={transformStyle}
            className="w-full max-w-[500px] preserve-3d cursor-pointer"
          >
            <HeroAnalyticsCard />
          </motion.div>
        </div>
      </div>
    </section>
  )
}

const websiteFeatures = [
  { 
    icon: ShieldCheck, 
    title: 'Role-Based Access', 
    text: 'Tailored administrative, instructor, and student portals with customized permissions and security controls.' 
  },
  { 
    icon: Scan, 
    title: 'Instant AI Check-in', 
    text: 'Lecturers scan student faces directly from the podium. Attendance is registered in milliseconds.' 
  },
  { 
    icon: BarChart3, 
    title: 'Trending Analytics', 
    text: 'Interactive weekly attendance trends, subject performance graphs, and attendance threshold warnings.' 
  },
  { 
    icon: Building2, 
    title: 'Department Sync', 
    text: 'Seamless management of Courses, Departments, and Subjects mapped directly to academic timetables.' 
  },
  { 
    icon: FileDown, 
    title: 'Instant Export', 
    text: 'Download compliant Excel sheets, CSV logs, and student attendance summary reports with one click.' 
  },
  { 
    icon: TrendingUp, 
    title: 'Real-Time Matrices', 
    text: 'Live updating dashboards showing classroom percentages, active lectures, and verified check-ins.' 
  },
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
          Everything Inside Fabsence
        </span>
        <h2 className="text-3xl md:text-5xl font-heading font-extrabold text-ink mb-5 leading-tight">
          Everything Your College Needs
        </h2>
        <p className="text-ink-soft text-lg font-medium">
          Built specifically for modern higher education to eliminate manual roll calls, stop proxy attendance, and provide instant insights.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {websiteFeatures.map(({ icon: Icon, title, text }, i) => (
          <motion.div
            key={title}
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ delay: i * 0.08, duration: 0.5, type: 'spring', stiffness: 200, damping: 20 }}
            whileHover={{ y: -10, scale: 1.02 }}
            className="group glassmorphism-card blue-glow-box rounded-[2rem] p-8 transition-all duration-300 relative overflow-hidden cursor-pointer"
          >
            {/* Glowing background aura */}
            <div className="absolute top-0 right-0 w-28 h-28 bg-blue/10 rounded-full blur-3xl group-hover:bg-blue/25 transition-colors" />

            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-dark via-blue to-blue-light flex items-center justify-center text-white mb-6 shadow-lg shadow-blue/25 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
              <Icon size={26} />
            </div>

            <h3 className="text-xl font-heading font-extrabold text-ink mb-3 group-hover:text-blue transition-colors">
              {title}
            </h3>
            <p className="text-sm text-ink-soft leading-relaxed font-medium">
              {text}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

const DEMO_STUDENTS_LIST = [
  { name: 'Arjun Rajan',  role: 'CSE Sem 6', confidence: '99%', box: { top: '22%', left: '12%', width: '120px', height: '130px' } },
  { name: 'Kavya Menon',  role: 'CSE Sem 6', confidence: '98%', box: { top: '20%', left: '38%', width: '120px', height: '130px' } },
  { name: 'Ravi Shankar', role: 'CSE Sem 6', confidence: '97%', box: { top: '19%', left: '65%', width: '120px', height: '130px' } },
  { name: 'Meera Iyer',   role: 'ECE Sem 4', confidence: '99%', box: { top: '55%', left: '25%', width: '120px', height: '130px' } },
]

function AIScannerDemo() {
  const [isScanning, setIsScanning] = useState(true)
  const [scannedStudents, setScannedStudents] = useState([])

  useEffect(() => {
    if (!isScanning) return
    let index = 0
    setScannedStudents([DEMO_STUDENTS_LIST[0]])
    const timer = setInterval(() => {
      index = (index + 1) % DEMO_STUDENTS_LIST.length
      setScannedStudents(DEMO_STUDENTS_LIST.slice(0, index + 1))
    }, 1400)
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
          The Ultimate Feature
        </span>
        <h2 className="text-3xl md:text-5xl font-heading font-extrabold text-ink mb-5 leading-tight">
          Lecturer Scans Classroom. <br />
          <span className="bg-gradient-to-r from-blue-dark via-blue to-blue-light bg-clip-text text-transparent">
            Attendance Marked Automatically.
          </span>
        </h2>
        <p className="text-ink-soft text-lg font-medium">
          The lecturer stands at the podium, points the smartphone or tablet camera towards the students, and Fabsence instantly identifies every face and updates the attendance register.
        </p>
      </motion.div>

      {/* Interactive Face Scanner Frame */}
      <motion.div 
        initial={{ opacity: 0, y: 50, scale: 0.96 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7 }}
        className="glassmorphism-card-dark rounded-[2.5rem] p-6 md:p-10 border border-slate-700 shadow-2xl relative overflow-hidden blue-glow-box"
      >
        {/* Top Header controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-700/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue/20 text-blue-light flex items-center justify-center border border-blue/40">
              <Camera size={20} />
            </div>
            <div>
              <h4 className="text-white font-heading font-bold text-base">Podium Live Camera View</h4>
              <p className="text-xs text-slate-400 font-medium">CSE 301 — Lecture Room 4B</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => { setIsScanning(!isScanning); setScannedStudents([]) }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue text-white text-xs font-bold shadow-lg hover:bg-blue-dark transition-colors"
            >
              {isScanning ? <Pause size={14} /> : <Play size={14} />}
              {isScanning ? 'Pause Scanner' : 'Resume Scan'}
            </button>
            <span className="text-xs text-emerald-400 font-mono bg-emerald-950/60 border border-emerald-500/30 px-3 py-1.5 rounded-xl flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              {scannedStudents.length} / {DEMO_STUDENTS_LIST.length} Faces Detected
            </span>
          </div>
        </div>

        {/* Viewfinder Canvas */}
        <div className="relative rounded-2xl overflow-hidden bg-slate-950 min-h-[380px] md:min-h-[460px] flex items-center justify-center border border-slate-800">
          <img 
            src={classroomScanImage}
            alt="Lecturer scanning classroom face recognition" 
            className="w-full h-full object-cover opacity-80"
          />

          {/* Laser Sweep Overlay */}
          {isScanning && (
            <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_15px_#38bdf8] animate-[laser-scan_3.5s_infinite_linear] pointer-events-none" />
          )}

          {/* Bounding Box Highlights for Detected Faces */}
          {scannedStudents.filter(Boolean).map((s) => (
            <motion.div
              key={s.name}
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.35, type: 'spring' }}
              className="absolute hidden md:block rounded-xl border-2 border-emerald-400 bg-emerald-500/10 shadow-[0_0_20px_rgba(52,211,153,0.4)] pointer-events-none"
              style={s.box || {}}
            >
              <div className="absolute -top-7 left-0 bg-emerald-500 text-slate-950 px-2 py-0.5 rounded text-[10px] font-extrabold tracking-wider whitespace-nowrap flex items-center gap-1 shadow-md">
                <Check size={12} strokeWidth={3} /> {s.name} ({s.confidence})
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  )
}

function AboutSection() {
  const benefits = [
    'Automated multi-face detection from lecturer podium',
    'Zero proxy attendance — biometric & visual proof',
    'Instant sync across Admin, Department & Student portals',
    'Instant notification alerts for low-attendance thresholds',
    'Exportable compliance reports for university boards',
  ]

  return (
    <section id="about" className="py-28 px-6 md:px-10 max-w-7xl mx-auto border-t border-slate-200/60">
      <div className="grid lg:grid-cols-12 gap-16 items-center">
        {/* Left Image visual showcase */}
        <motion.div 
          initial={{ opacity: 0, x: -50, scale: 0.95 }}
          whileInView={{ opacity: 1, x: 0, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          whileHover={{ scale: 1.02 }}
          className="lg:col-span-6 relative rounded-[2.5rem] overflow-hidden blue-glow-box shadow-2xl group cursor-pointer"
        >
          <img 
            src={dashboardPreviewImage} 
            alt="Fabsence AI attendance dashboard preview"
            className="w-full h-[440px] object-cover group-hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent p-8 flex flex-col justify-end">
            <span className="text-xs font-bold text-blue-light uppercase tracking-widest bg-blue/20 px-3 py-1 rounded-full w-fit mb-2 backdrop-blur-md border border-blue/30">
              Real-Time Verification
            </span>
            <h3 className="text-2xl font-heading font-extrabold text-white mb-2">
              Transforming Classroom Attendance
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed max-w-md">
              Fabsence empowers educational institutions with state-of-the-art face recognition technology, saving hours of lecture time every week.
            </p>
          </div>
        </motion.div>

        {/* Right Description */}
        <motion.div 
          initial={{ opacity: 0, x: 50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="lg:col-span-6 flex flex-col"
        >
          <span className="inline-block text-xs font-extrabold tracking-widest uppercase text-blue bg-blue/10 px-4 py-1.5 rounded-full mb-4 w-fit border border-blue/20">
            About Fabsence
          </span>
          <h2 className="text-3xl md:text-4xl font-heading font-extrabold text-ink mb-6 leading-tight">
            Designed for Modern Lecturers <br />
            <span className="bg-gradient-to-r from-blue-dark via-blue to-blue-light bg-clip-text text-transparent">
              & Higher Education
            </span>
          </h2>
          <p className="text-ink-soft text-base leading-relaxed mb-8 font-medium">
            Fabsence replaces outdated paper sheets with instant face recognition. Lecturers no longer waste 15 minutes calling roll numbers — simply capture the classroom from the podium and let AI mark attendance accurately.
          </p>

          <ul className="space-y-4">
            {benefits.map((item, idx) => (
              <motion.li
                key={item}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1, duration: 0.4 }}
                whileHover={{ x: 6 }}
                className="flex items-start gap-3.5 group cursor-pointer"
              >
                <div className="w-6 h-6 rounded-full bg-blue/15 flex items-center justify-center text-blue shrink-0 mt-0.5 group-hover:bg-blue group-hover:text-white transition-colors">
                  <Check size={14} strokeWidth={3} />
                </div>
                <span className="text-ink font-semibold text-sm leading-relaxed group-hover:text-blue transition-colors">
                  {item}
                </span>
              </motion.li>
            ))}
          </ul>
        </motion.div>
      </div>
    </section>
  )
}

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
        {/* Left copy */}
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
          <h2 className="text-3xl md:text-5xl font-heading font-extrabold text-ink mb-6 leading-tight">
            Ready to Modernize Your <br />Lectures Portal?
          </h2>
          <p className="text-ink-soft text-lg mb-8 font-medium">
            Join institutions advancing beyond physical registers. Get in touch to schedule an institutional demo or start directly.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link 
              to="/signup" 
              className="inline-flex items-center gap-2.5 text-white bg-gradient-to-r from-blue-dark via-blue to-blue-light px-8 py-4 rounded-2xl shadow-xl shadow-blue/20 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 font-bold"
            >
              Start Free Account <ArrowRight size={17} />
            </Link>
            <Link 
              to="/login" 
              className="text-ink font-bold px-8 py-4 rounded-2xl border border-slate-200 bg-white/80 hover:bg-slate-100 transition-all duration-300 shadow-sm"
            >
              Login Console
            </Link>
          </div>
        </motion.div>

        {/* Right Form Card */}
        <motion.div 
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-6"
        >
          <div className="glassmorphism-card p-8 md:p-10 rounded-[2rem] blue-glow-box relative overflow-hidden">
            <h3 className="text-2xl font-heading font-extrabold text-ink mb-6">Inquire For Demo</h3>
            
            <AnimatePresence mode="wait">
              {!submitted ? (
                <motion.form 
                  key="form"
                  onSubmit={handleSubmit} 
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1.5">Your Name</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Prof. John Doe"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-3.5 rounded-xl bg-white border border-slate-200 focus:border-blue focus:ring-2 focus:ring-blue/20 outline-none text-sm transition-all font-medium text-ink"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1.5">Institution Email</label>
                    <input 
                      type="email" 
                      required
                      placeholder="john@university.edu"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-3.5 rounded-xl bg-white border border-slate-200 focus:border-blue focus:ring-2 focus:ring-blue/20 outline-none text-sm transition-all font-medium text-ink"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1.5">Message / Requirements</label>
                    <textarea 
                      required
                      rows={3}
                      placeholder="Tell us about your department or college requirements..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full px-4 py-3.5 rounded-xl bg-white border border-slate-200 focus:border-blue focus:ring-2 focus:ring-blue/20 outline-none text-sm transition-all font-medium text-ink resize-none"
                    />
                  </div>
                  <button 
                    type="submit" 
                    disabled={isSubmitting}
                    className="w-full inline-flex items-center justify-center gap-2 text-white bg-gradient-to-r from-blue-dark via-blue to-blue-light px-6 py-4 rounded-xl shadow-lg shadow-blue/20 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 font-bold disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <><RefreshCw size={16} className="animate-spin" /> Sending...</>
                    ) : (
                      <><Send size={16} /> Submit Demo Inquiry</>
                    )}
                  </button>
                </motion.form>
              ) : (
                <motion.div 
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center py-10 text-center"
                >
                  <div className="w-16 h-16 rounded-full bg-success/15 flex items-center justify-center text-success mb-4 shadow-lg shadow-success/10">
                    <Check size={32} strokeWidth={3} />
                  </div>
                  <h4 className="text-xl font-heading font-extrabold text-ink mb-2">Request Received!</h4>
                  <p className="text-xs text-ink-soft max-w-xs font-medium">Thank you. A Fabsence academic specialist will reach out to your email shortly.</p>
                  <button 
                    onClick={() => setSubmitted(false)}
                    className="mt-6 text-xs font-bold text-blue hover:text-blue-dark transition-colors"
                  >
                    Send another message
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="border-t border-slate-200/60 bg-white/60 backdrop-blur-md px-6 md:px-10 py-16 relative z-10">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-dark to-blue flex items-center justify-center shadow shadow-blue/20">
            <span className="text-white font-heading font-extrabold text-lg">F</span>
          </div>
          <span className="font-heading font-extrabold text-ink text-xl">Fabsence</span>
        </Link>

        <div className="flex items-center gap-8 text-sm font-semibold text-ink-soft">
          <a href="#hero" className="hover:text-blue transition duration-300">Home</a>
          <a href="#features" className="hover:text-blue transition duration-300">Features</a>
          <a href="#scanner-demo" className="hover:text-blue transition duration-300">AI Scanner</a>
          <a href="#about" className="hover:text-blue transition duration-300">About</a>
          <a href="#contact" className="hover:text-blue transition duration-300">Contact</a>
        </div>

        <div className="flex items-center gap-4 text-ink-soft">
          <a href="#" className="w-9 h-9 rounded-full bg-slate-100 hover:bg-blue/10 hover:text-blue flex items-center justify-center transition duration-300"><Twitter size={16} /></a>
          <a href="#" className="w-9 h-9 rounded-full bg-slate-100 hover:bg-blue/10 hover:text-blue flex items-center justify-center transition duration-300"><Linkedin size={16} /></a>
          <a href="#" className="w-9 h-9 rounded-full bg-slate-100 hover:bg-blue/10 hover:text-blue flex items-center justify-center transition duration-300"><Github size={16} /></a>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto border-t border-slate-200/60 mt-10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-center text-xs text-ink-soft/70 font-semibold uppercase tracking-wider">
          © {new Date().getFullYear()} Fabsence · Smart Attendance Ecosystem · Team Fab Four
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

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 text-ink overflow-x-hidden select-none">
      <StyleInjector />
      <Navbar />
      <Hero />
      <FeaturesSection />
      <AIScannerDemo />
      <AboutSection />
      <ContactCTA />
      <Footer />
    </div>
  )
}