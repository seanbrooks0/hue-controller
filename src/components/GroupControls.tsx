import { useState, useMemo } from 'react'
import type { HueLight } from '../types/hue'
import { xyToRGB, rgbToCSS } from '../utils/colorConversion'
import { BrightnessSlider } from './BrightnessSlider'
import { ColorPicker } from './ColorPicker'

export interface GroupControlsProps {
  selectedIds: Set<string>
  lights: Record<string, HueLight>
  totalCount: number
  onGroupOn: (ids: string[], on: boolean) => void
  onGroupBrightness: (ids: string[], brightness: number) => void
  onGroupColor: (ids: string[], xy: [number, number]) => void
  onSelectAll: (ids: string[]) => void
  onDone: () => void
}

export function GroupControls({
  selectedIds,
  lights,
  totalCount,
  onGroupOn,
  onGroupBrightness,
  onGroupColor,
  onSelectAll,
  onDone,
}: GroupControlsProps) {
  const [showColorPicker, setShowColorPicker] = useState(false)

  const ids = useMemo(() => Array.from(selectedIds), [selectedIds])
  const allLightIds = useMemo(() => Object.keys(lights), [lights])

  // Compute average state of selected lights
  const { anyOn, avgBrightness, avgXY, avgColor } = useMemo(() => {
    let onCount = 0
    let briSum = 0
    let briCount = 0
    let xSum = 0
    let ySum = 0
    let xyCount = 0

    for (const id of ids) {
      const light = lights[id]
      if (!light) continue
      if (light.state.on) {
        onCount++
        briSum += light.state.bri
        briCount++
      }
      if (light.state.xy) {
        xSum += light.state.xy[0]
        ySum += light.state.xy[1]
        xyCount++
      }
    }

    const avgBri = briCount > 0 ? Math.round(briSum / briCount) : 127
    const avgXy: [number, number] | undefined =
      xyCount > 0 ? [xSum / xyCount, ySum / xyCount] : undefined

    const rgb = avgXy
      ? xyToRGB({ x: avgXy[0], y: avgXy[1] }, avgBri)
      : { r: 255, g: 214, b: 170 }

    return {
      anyOn: onCount > 0,
      avgBrightness: avgBri,
      avgXY: avgXy,
      avgColor: rgbToCSS(rgb),
    }
  }, [ids, lights])

  const allSelected = ids.length === totalCount

  return (
    <>
      <div className="above-nav fixed left-0 right-0 z-40 border-t border-white/10 bg-[#0a0a0f]/95 px-4 pb-4 pt-3 backdrop-blur-xl">
        {/* Header row */}
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-white">
              {ids.length} selected
            </span>
            <button
              onClick={() =>
                allSelected ? onDone() : onSelectAll(allLightIds)
              }
              className="py-3 text-sm text-white/50 active:text-white/80"
            >
              {allSelected ? 'Deselect All' : 'Select All'}
            </button>
          </div>
          <button
            onClick={onDone}
            className="rounded-lg bg-white/10 px-4 py-3 text-sm font-medium text-white active:bg-white/20"
          >
            Done
          </button>
        </div>

        {/* Controls row */}
        <div className="flex items-center gap-3">
          {/* Master on/off */}
          <button
            onClick={() => onGroupOn(ids, !anyOn)}
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-colors ${
              anyOn ? 'bg-white/20 text-white' : 'bg-white/5 text-white/30'
            }`}
            aria-label={anyOn ? 'Turn all off' : 'Turn all on'}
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
              <line x1="12" y1="2" x2="12" y2="6" />
              <circle cx="12" cy="14" r="8" />
              {anyOn && <circle cx="12" cy="14" r="3" fill="currentColor" />}
            </svg>
          </button>

          {/* Master brightness */}
          <div className="flex-1">
            <BrightnessSlider
              brightness={anyOn ? avgBrightness : 0}
              color={anyOn ? avgColor : undefined}
              onChange={(bri) => onGroupBrightness(ids, bri)}
            />
          </div>

          {/* Color picker trigger */}
          <button
            onClick={() => setShowColorPicker(true)}
            className="h-12 w-12 shrink-0 rounded-full border border-white/10"
            style={{
              backgroundColor: anyOn ? avgColor : 'rgba(255,255,255,0.05)',
            }}
            aria-label="Change color for selected lights"
          />
        </div>
      </div>

      {/* Group color picker modal */}
      {showColorPicker && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
          onClick={() => setShowColorPicker(false)}
        >
          <div
            className="mx-4 w-full max-w-sm rounded-2xl border border-white/10 bg-[#1a1a24] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="mb-4 text-center text-sm font-medium text-white">
              {ids.length} lights
            </h3>
            <ColorPicker
              currentXY={avgXY}
              onColorChange={(xy) => onGroupColor(ids, xy)}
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
