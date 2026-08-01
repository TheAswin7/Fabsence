export default function Card({ title, icon: Icon, action, children, className = '' }) {
  return (
    <div className={`bg-surface border border-border rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow duration-300 ${className}`}>
      {(title || action) && (
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          {title && (
            <h3 className="flex items-center gap-2 font-heading font-semibold text-ink text-sm sm:text-base truncate">
              {Icon && (
                <span className="w-7 h-7 rounded-lg bg-blue/10 text-blue flex items-center justify-center shrink-0">
                  <Icon size={14} />
                </span>
              )}
              <span className="truncate">{title}</span>
            </h3>
          )}
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      {children}
    </div>
  )
}
