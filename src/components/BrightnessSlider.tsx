import { useRef, useCallback } from 'react'

export interface BrightnessSliderProps {
  brightness: number // 0-254
  color?: string // CSS color for the fill
  onChange: (brightness: number) => void
}

export function BrightnessSlider({ brightness, color, onChange }: BrightnessSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const lastSentRef = useRef<number>(0)
  const rafRef = useRef<number | null>(null)

  const getBrightnessFromEvent = useCallback(
    (clientX: number): number => {
      const track = trackRef.current
      if (!track) return brightness
      const rect = track.getBoundingClientRect()
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
      return Math.round(ratio * 254)
    },
    [brightness]
  )

  const emitChange = useCallback(
    (value: number) => {
      const now = Date.now()
      // Rate limit to ~10 updates/sec (100ms) to respect Hue bridge limits
      if (now - lastSentRef.current < 100) return
      lastSentRef.current = now
      onChange(value)
    },
    [onChange]
  )

  const handleMove = useCallback(
    (clientX: number) => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
      rafRef.current = requestAnimationFrame(() => {
        const value = getBrightnessFromEvent(clientX)
        emitChange(value)
        rafRef.current = null
      })
    },
    [getBrightnessFromEvent, emitChange]
  )

  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      e.preventDefault()
      const touch = e.touches[0]
      handleMove(touch.clientX)

      const onTouchMove = (ev: TouchEvent) => {
        ev.preventDefault()
        handleMove(ev.touches[0].clientX)
      }
      const onTouchEnd = (ev: TouchEvent) => {
        ev.preventDefault()
        // Send final value without rate limit
        const lastTouch = ev.changedTouches[0]
        const finalValue = getBrightnessFromEvent(lastTouch.clientX)
        onChange(finalValue)
        document.removeEventListener('touchmove', onTouchMove)
        document.removeEventListener('touchend', onTouchEnd)
      }
      document.addEventListener('touchmove', onTouchMove, { passive: false })
      document.addEventListener('touchend', onTouchEnd, { passive: false })
    },
    [handleMove, getBrightnessFromEvent, onChange]
  )

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault()
      handleMove(e.clientX)

      const onMouseMove = (ev: MouseEvent) => handleMove(ev.clientX)
      const onMouseUp = (ev: MouseEvent) => {
        const finalValue = getBrightnessFromEvent(ev.clientX)
        onChange(finalValue)
        document.removeEventListener('mousemove', onMouseMove)
        document.removeEventListener('mouseup', onMouseUp)
      }
      document.addEventListener('mousemove', onMouseMove)
      document.addEventListener('mouseup', onMouseUp)
    },
    [handleMove, getBrightnessFromEvent, onChange]
  )

  const percent = (brightness / 254) * 100
  const fillColor = color || 'rgba(255, 255, 255, 0.8)'

  return (
    <div
      ref={trackRef}
      onTouchStart={handleTouchStart}
      onMouseDown={handleMouseDown}
      className="relative h-10 w-full cursor-pointer touch-none rounded-full bg-white/10"
      role="slider"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
      aria-label="Brightness"
    >
      <div
        className="absolute inset-y-0 left-0 rounded-full transition-[width,background-color] duration-75"
        style={{
          width: `${percent}%`,
          backgroundColor: fillColor,
          opacity: 0.6,
        }}
      />
      <div
        className="absolute top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-white shadow-lg transition-[left] duration-75"
        style={{ left: `${percent}%` }}
      />
    </div>
  )
}
