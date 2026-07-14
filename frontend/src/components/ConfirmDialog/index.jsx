import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FiAlertTriangle, FiX } from 'react-icons/fi'
import Button from '../Button'

/**
 * ConfirmDialog — replaces all window.confirm / window.prompt / window.alert calls.
 *
 * Props:
 *   open          boolean   — whether the dialog is shown
 *   onClose       fn        — called when the user cancels or clicks the backdrop
 *   onConfirm     fn(value) — called with the input value (or true) on confirmation
 *   title         string    — dialog heading
 *   message       string    — descriptive body text
 *   confirmLabel  string    — label for the confirm button (default: "Confirm")
 *   cancelLabel   string    — label for the cancel button (default: "Cancel")
 *   variant       'danger' | 'primary'  — colour of the confirm button
 *   withInput     boolean   — when true renders a text input (replaces window.prompt)
 *   inputLabel    string    — label for the input field
 *   inputPlaceholder string — placeholder for the input field
 */
export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  withInput = false,
  inputLabel = '',
  inputPlaceholder = '',
}) {
  const [inputValue, setInputValue] = useState('')
  const cancelRef = useRef(null)

  // Reset input when dialog opens/closes
  useEffect(() => {
    if (!open) setInputValue('')
  }, [open])

  // Escape key
  useEffect(() => {
    if (!open) return
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [open, onClose])

  // Scroll lock
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  // Focus the cancel button on open for safety
  useEffect(() => {
    if (open) setTimeout(() => cancelRef.current?.focus(), 50)
  }, [open])

  const handleConfirm = () => {
    onConfirm(withInput ? inputValue : true)
    onClose()
  }

  const confirmBtnClass =
    variant === 'danger'
      ? 'bg-danger hover:bg-danger/90 text-white shadow-lg shadow-danger/20'
      : undefined

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title">
          <motion.div
            className="absolute inset-0 bg-ink/50 backdrop-blur-sm"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          />
          <motion.div
            className="relative bg-surface rounded-2xl w-full max-w-md p-6 shadow-2xl"
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
          >
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-ink-soft hover:text-ink transition-colors p-1 rounded-lg hover:bg-cream-soft"
              aria-label="Close"
            >
              <FiX size={18} />
            </button>

            {/* Icon + Title */}
            <div className="flex items-start gap-4 mb-4">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${variant === 'danger' ? 'bg-danger/15 text-danger' : 'bg-blue/10 text-blue'}`}>
                <FiAlertTriangle size={20} />
              </div>
              <div className="flex-1 pt-1">
                <h3 id="confirm-title" className="font-heading font-semibold text-ink text-base">{title}</h3>
                {message && <p className="text-sm text-ink-soft mt-1 leading-relaxed">{message}</p>}
              </div>
            </div>

            {/* Optional input */}
            {withInput && (
              <div className="mb-5">
                {inputLabel && (
                  <label className="block text-sm font-medium text-ink mb-1.5">{inputLabel}</label>
                )}
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={inputPlaceholder}
                  className="w-full px-4 py-3 rounded-xl border border-border bg-surface text-ink placeholder:text-ink-soft/60 focus:outline-none focus:ring-2 focus:ring-blue/30 focus:border-blue transition text-sm"
                  onKeyDown={(e) => { if (e.key === 'Enter') handleConfirm() }}
                />
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-4 border-t border-border">
              <Button ref={cancelRef} type="button" variant="secondary" onClick={onClose}>
                {cancelLabel}
              </Button>
              <button
                onClick={handleConfirm}
                className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-medium transition-all ${
                  confirmBtnClass ?? 'bg-gradient-to-r from-blue to-blue-light text-white shadow-lg shadow-blue/25 hover:shadow-xl hover:-translate-y-0.5'
                }`}
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
