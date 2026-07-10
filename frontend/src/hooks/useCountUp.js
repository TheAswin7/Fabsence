import { useEffect, useRef, useState } from 'react'

// Animates from the previous value to `target` whenever it changes — used
// for stat tiles so a live-polling number update reads as a "tick" rather
// than an abrupt jump. Non-finite targets (e.g. still loading) pass through.
export function useCountUp(target, { duration = 700 } = {}) {
  const [display, setDisplay] = useState(target)
  const fromRef = useRef(target)
  const frameRef = useRef(null)

  useEffect(() => {
    if (typeof target !== 'number' || !Number.isFinite(target)) {
      setDisplay(target)
      return undefined
    }

    const from = typeof fromRef.current === 'number' ? fromRef.current : target
    const start = performance.now()

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3) // ease-out cubic
      setDisplay(from + (target - from) * eased)
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(tick)
      } else {
        fromRef.current = target
      }
    }

    frameRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, duration])

  return typeof display === 'number' ? Math.round(display) : display
}
