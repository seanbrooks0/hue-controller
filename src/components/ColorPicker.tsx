import { useRef, useEffect, useCallback } from 'react'
import { hsbToRGB, rgbToXY, rgbToCSS, xyToRGB, rgbToHSB } from '../utils/colorConversion'

export interface ColorPickerProps {
  onColorChange: (xy: [number, number]) => void
  currentXY?: [number, number]
}

const WHEEL_SIZE = 280
const HALF = WHEEL_SIZE / 2

export function ColorPicker({ onColorChange, currentXY }: ColorPickerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const lastSentRef = useRef<number>(0)

  // Draw the color wheel
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    canvas.width = WHEEL_SIZE * dpr
    canvas.height = WHEEL_SIZE * dpr
    ctx.scale(dpr, dpr)

    // Draw HSB color wheel
    for (let angle = 0; angle < 360; angle++) {
      const startAngle = ((angle - 1) * Math.PI) / 180
      const endAngle = ((angle + 1) * Math.PI) / 180

      const gradient = ctx.createRadialGradient(HALF, HALF, 0, HALF, HALF, HALF)
      const rgb = hsbToRGB({ h: angle, s: 100, b: 100 })
      gradient.addColorStop(0, 'white')
      gradient.addColorStop(1, rgbToCSS(rgb))

      ctx.beginPath()
      ctx.moveTo(HALF, HALF)
      ctx.arc(HALF, HALF, HALF, startAngle, endAngle)
      ctx.closePath()
      ctx.fillStyle = gradient
      ctx.fill()
    }
  }, [])

  const getColorFromPosition = useCallback(
    (clientX: number, clientY: number): [number, number] | null => {
      const canvas = canvasRef.current
      if (!canvas) return null

      const rect = canvas.getBoundingClientRect()
      const x = clientX - rect.left
      const y = clientY - rect.top

      // Scale to canvas logical coords
      const scaleX = WHEEL_SIZE / rect.width
      const scaleY = WHEEL_SIZE / rect.height
      const cx = x * scaleX
      const cy = y * scaleY

      // Check if within circle
      const dx = cx - HALF
      const dy = cy - HALF
      const dist = Math.sqrt(dx * dx + dy * dy)
      if (dist > HALF) return null

      // Convert position to HSB
      let angle = (Math.atan2(dy, dx) * 180) / Math.PI
      if (angle < 0) angle += 360

      const saturation = Math.min(100, (dist / HALF) * 100)
      const rgb = hsbToRGB({ h: angle, s: saturation, b: 100 })
      const xy = rgbToXY(rgb)

      return [xy.x, xy.y]
    },
    []
  )

  const emitColor = useCallback(
    (xy: [number, number]) => {
      const now = Date.now()
      if (now - lastSentRef.current < 100) return
      lastSentRef.current = now
      onColorChange(xy)
    },
    [onColorChange]
  )

  const handleInteraction = useCallback(
    (clientX: number, clientY: number, force = false) => {
      const xy = getColorFromPosition(clientX, clientY)
      if (!xy) return
      if (force) {
        onColorChange(xy)
      } else {
        emitColor(xy)
      }
    },
    [getColorFromPosition, emitColor, onColorChange]
  )

  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      e.preventDefault()
      const touch = e.touches[0]
      handleInteraction(touch.clientX, touch.clientY)

      const onTouchMove = (ev: TouchEvent) => {
        ev.preventDefault()
        handleInteraction(ev.touches[0].clientX, ev.touches[0].clientY)
      }
      const onTouchEnd = (ev: TouchEvent) => {
        ev.preventDefault()
        const last = ev.changedTouches[0]
        handleInteraction(last.clientX, last.clientY, true)
        document.removeEventListener('touchmove', onTouchMove)
        document.removeEventListener('touchend', onTouchEnd)
      }
      document.addEventListener('touchmove', onTouchMove, { passive: false })
      document.addEventListener('touchend', onTouchEnd, { passive: false })
    },
    [handleInteraction]
  )

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault()
      handleInteraction(e.clientX, e.clientY)

      const onMouseMove = (ev: MouseEvent) =>
        handleInteraction(ev.clientX, ev.clientY)
      const onMouseUp = (ev: MouseEvent) => {
        handleInteraction(ev.clientX, ev.clientY, true)
        document.removeEventListener('mousemove', onMouseMove)
        document.removeEventListener('mouseup', onMouseUp)
      }
      document.addEventListener('mousemove', onMouseMove)
      document.addEventListener('mouseup', onMouseUp)
    },
    [handleInteraction]
  )

  // Compute indicator position from currentXY
  let indicatorStyle: React.CSSProperties | undefined
  if (currentXY) {
    const rgb = xyToRGB({ x: currentXY[0], y: currentXY[1] })
    const hsb = rgbToHSB(rgb)
    const angleRad = (hsb.h * Math.PI) / 180
    const dist = (hsb.s / 100) * HALF
    const ix = HALF + Math.cos(angleRad) * dist
    const iy = HALF + Math.sin(angleRad) * dist
    indicatorStyle = {
      left: `${(ix / WHEEL_SIZE) * 100}%`,
      top: `${(iy / WHEEL_SIZE) * 100}%`,
    }
  }

  return (
    <div className="flex flex-col items-center">
      <div className="relative aspect-square w-full max-w-[280px]">
        <canvas
          ref={canvasRef}
          onTouchStart={handleTouchStart}
          onMouseDown={handleMouseDown}
          className="h-full w-full cursor-crosshair touch-none rounded-full"
          style={{ width: WHEEL_SIZE, height: WHEEL_SIZE }}
        />
        {indicatorStyle && (
          <div
            className="pointer-events-none absolute h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-lg"
            style={indicatorStyle}
          />
        )}
      </div>
    </div>
  )
}
