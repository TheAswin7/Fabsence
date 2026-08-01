import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiLogOut, FiX } from 'react-icons/fi'

export default function LogoutModal({ isOpen, onClose, onConfirm, isLoggingOut = false }) {
  // Listen for Escape key to close modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen && !isLoggingOut) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose, isLoggingOut])

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          {/* Backdrop Blur Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            onClick={isLoggingOut ? undefined : onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-md"
            aria-hidden="true"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-md bg-surface border border-blue-500/20 rounded-2xl sm:rounded-3xl shadow-2xl shadow-blue-500/10 overflow-hidden z-10 p-6 sm:p-7"
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-modal-title"
          >
            {/* Top Blue Ambient Glow Line */}
            <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-blue-600 via-blue to-cyan-400" />

            {/* Close (X) Button */}
            <button
              onClick={onClose}
              disabled={isLoggingOut}
              className="absolute top-4 right-4 p-2 rounded-xl text-ink-soft hover:text-ink hover:bg-cream-soft transition-colors disabled:opacity-50"
              aria-label="Close dialog"
            >
              <FiX size={18} />
            </button>

            {/* Content */}
            <div className="flex flex-col items-center text-center pt-2">
              {/* Icon Container with Blue Neon Aura */}
              <div className="w-14 h-14 rounded-2xl bg-blue/10 border border-blue/20 text-blue flex items-center justify-center mb-5 shadow-lg shadow-blue/10">
                <FiLogOut size={26} className="translate-x-0.5" />
              </div>

              {/* Title & Description */}
              <h3 id="logout-modal-title" className="text-xl font-heading font-extrabold text-ink mb-2">
                Log Out
              </h3>
              <p className="text-sm text-ink-soft font-medium leading-relaxed mb-7 max-w-xs">
                Are you sure you want to log out?
              </p>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-3 w-full">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isLoggingOut}
                  className="px-5 py-3 rounded-xl border border-border text-ink-soft hover:text-ink hover:bg-cream-soft font-semibold text-sm transition-all duration-200 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={onConfirm}
                  disabled={isLoggingOut}
                  className="px-5 py-3 rounded-xl bg-gradient-to-r from-blue to-blue-dark hover:from-blue-dark hover:to-blue text-white font-semibold text-sm shadow-md shadow-blue/25 hover:shadow-lg hover:shadow-blue/35 transition-all duration-200 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
                >
                  {isLoggingOut ? (
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <FiLogOut size={16} />
                      Logout
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
