import { useState, useRef, useCallback } from 'react'
import type { HueLight } from '../types/hue'
import { xyToRGB, rgbToCSS } from '../utils/colorConversion'
import { BrightnessSlider } from './BrightnessSlider'
import { ColorPicker } from './ColorPicker'

export interface LightCardProps {
  lightId: string
  light: HueLight
  isSelecting: boolean
  isSelected: boolean
  onToggle: (id: string) => void
  onBrightness: (id: string, brightness: number) => void
  onColor: (id: string, xy: [number, number]) => void
  onLongPress: (id: string) => void
  onSelect: (id: string) => void
}

const LONG_PRESS_MS = 500

export function LightCard({
  lightId,
  light,
  isSelecting,
  isSelected,
  onToggle,
  onBrightness,
  onColor,
  onLongPress,
  onSelect,
}: LightCardProps) {
  const [showColorPicker, setShowColorPicker] = useState(false)
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const didLongPress = useRef(false)

  const { state } = light
  const isOn = state.on
  const isReachable = state.reachable

  // Compute display color from light state
  const rgb = state.xy
    ? xyToRGB({ x: state.xy[0], y: state.xy[1] }, isOn ? state.bri : 0)
    : { r: 255, g: 214, b: 170 } // warm white fallback
  const cssColor = rgbToCSS(rgb)

  // Glow color at reduced opacity for the ambient effect
  const glowColor = isOn
    ? `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.3)`
    : 'transparent'

  const clearLongPress = useCallback(() => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current)
      longPressTimer.current = null
    }
  }, [])

  const handlePointerDown = useCallback(() => {
    didLongPress.current = false
    longPressTimer.current = setTimeout(() => {
      didLongPress.current = true
      onLongPress(lightId)
    }, LONG_PRESS_MS)
  }, [lightId, onLongPress])

  const handlePointerUp = useCallback(() => {
    clearLongPress()
  }, [clearLongPress])

  const handleCardClick = useCallback(() => {
    if (didLongPress.current) return
    if (isSelecting) {
      onSelect(lightId)
    }
  }, [isSelecting, lightId, onSelect])

  // Selection mode border
  const selectionBorder = isSelecting
    ? isSelected
      ? 'ring-2 ring-white/60'
      : 'ring-1 ring-white/20'
    : ''

  return (
    <>
      <div
        className={`relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl transition-all duration-300 ${selectionBorder}`}
        style={{
          boxShadow: isOn ? `0 0 24px 4px ${glowColor}` : 'none',
        }}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerLeave={clearLongPress}
        onContextMenu={(e) => e.preventDefault()}
        onClick={handleCardClick}
      >
        {/* Selection checkbox */}
        {isSelecting && (
          <div className="absolute right-2 top-2 z-10">
            <div
              className={`flex h-6 w-6 items-center justify-center rounded-full border-2 transition-colors ${
                isSelected
                  ? 'border-white bg-white'
                  : 'border-white/30 bg-transparent'
              }`}
            >
              {isSelected && (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0a0a0f" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
            </div>
          </div>
        )}

        {/* Header: name + toggle */}
        <div className="flex items-center justify-between">
          <h3 className="truncate pr-2 text-sm font-medium text-white">
            {light.name}
          </h3>
          {!isSelecting && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                onToggle(lightId)
              }}
              disabled={!isReachable}
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors ${
                isOn
                  ? 'bg-white/20 text-white'
                  : 'bg-white/5 text-white/30'
              } ${!isReachable ? 'cursor-not-allowed opacity-40' : ''}`}
              aria-label={isOn ? 'Turn off' : 'Turn on'}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                {isOn && <circle cx="12" cy="12" r="4" fill="currentColor" />}
              </svg>
            </button>
          )}
        </div>

        {/* Status line */}
        {!isReachable && (
          <p className="mt-1 text-xs text-red-400/70">Unreachable</p>
        )}

        {/* Color indicator — tap to open picker (disabled in selection mode) */}
        {!isSelecting && (
          <button
            onClick={(e) => {
              e.stopPropagation()
              setShowColorPicker(true)
            }}
            disabled={!isReachable}
            className="mt-3 h-12 w-full rounded-lg transition-all duration-300"
            style={{
              backgroundColor: isOn ? cssColor : 'rgba(255,255,255,0.05)',
              opacity: isOn ? 1 : 0.3,
            }}
            aria-label="Change color"
          />
        )}

        {/* Brightness slider (disabled in selection mode) */}
        {!isSelecting && (
          <div className="mt-3">
            <BrightnessSlider
              brightness={isOn ? state.bri : 0}
              color={isOn ? cssColor : undefined}
              onChange={(bri) => onBrightness(lightId, bri)}
            />
          </div>
        )}

        {/* Brightness percentage */}
        <p className={`${isSelecting ? 'mt-2' : 'mt-1'} text-right text-xs text-white/40`}>
          {isOn ? `${Math.round((state.bri / 254) * 100)}%` : 'Off'}
        </p>
      </div>

      {/* Color picker modal */}
      {showColorPicker && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
          onClick={() => setShowColorPicker(false)}
        >
          <div
            className="mx-4 max-h-[90vh] w-full max-w-sm overflow-y-auto rounded-2xl border border-white/10 bg-[#1a1a24] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="mb-4 text-center text-sm font-medium text-white">
              {light.name}
            </h3>
            <ColorPicker
              currentXY={state.xy}
              onColorChange={(xy) => onColor(lightId, xy)}
            />
            <button
              onClick={() => setShowColorPicker(false)}
              className="mt-4 w-full rounded-xl bg-white/10 py-3 text-sm font-medium text-white"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </>
  )
}
