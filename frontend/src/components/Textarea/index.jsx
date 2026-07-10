import { forwardRef, useId } from 'react'

const Textarea = forwardRef(function Textarea({ label, error, id, rows = 4, ...props }, ref) {
  const generatedId = useId()
  const textareaId = id || generatedId

  return (
    <div>
      {label && <label htmlFor={textareaId} className="block text-sm font-medium text-ink mb-1.5">{label}</label>}
      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        className={`w-full px-4 py-3 rounded-xl border bg-surface text-ink placeholder:text-ink-soft/60 focus:outline-none focus:ring-2 focus:ring-blue/30 focus:border-blue transition text-sm resize-none ${
          error ? 'border-danger' : 'border-border'
        }`}
        {...props}
      />
      {error && <p className="text-danger text-xs mt-1.5">{error}</p>}
    </div>
  )
})

export default Textarea
