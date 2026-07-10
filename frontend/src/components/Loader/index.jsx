export default function Loader({ full = false }) {
  const spinner = (
    <div className="relative w-9 h-9">
      <div className="absolute inset-0 rounded-full border-[3px] border-border" />
      <div className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-blue border-r-blue-light animate-spin" />
    </div>
  )
  if (!full) return spinner
  return (
    <div className="min-h-screen flex items-center justify-center bg-cream">
      {spinner}
    </div>
  )
}
