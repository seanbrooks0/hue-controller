import { useState } from 'react'
import type { HueLight, LightShowStep } from '../types/hue'
import { xyToRGB, rgbToCSS, hsbToRGB, rgbToXY } from '../utils/colorConversion'
import { ColorPicker } from './ColorPicker'

export interface LightShowEditorProps {
  steps: LightShowStep[]
  lights: Record<string, HueLight>
  onChange: (steps: LightShowStep[]) => void
}

const DEFAULT_STEP: LightShowStep = {
  lightIds: ['*'],
  xy: [0.3127, 0.329],
  brightness: 254,
  transitionTime: 10, // 1 second
  holdTime: 2000,     // 2 seconds
}

// Quick color palette for step colors
const QUICK_COLORS: { name: string; xy: [number, number] }[] = (() => {
  const colors = [
    { name: 'Red', h: 0 },
    { name: 'Orange', h: 30 },
    { name: 'Yellow', h: 55 },
    { name: 'Green', h: 120 },
    { name: 'Cyan', h: 180 },
    { name: 'Blue', h: 240 },
    { name: 'Purple', h: 280 },
    { name: 'Pink', h: 320 },
  ]
  return colors.map(({ name, h }) => {
    const rgb = hsbToRGB({ h, s: 100, b: 100 })
    const xy = rgbToXY(rgb)
    return { name, xy: [xy.x, xy.y] as [number, number] }
  })
})()

export function LightShowEditor({
  steps,
  lights,
  onChange,
}: LightShowEditorProps) {
  const [editingStepIndex, setEditingStepIndex] = useState<number | null>(null)
  const [showColorPicker, setShowColorPicker] = useState(false)

  const lightEntries = Object.entries(lights)

  const addStep = () => {
    onChange([...steps, { ...DEFAULT_STEP }])
  }

  const removeStep = (index: number) => {
    onChange(steps.filter((_, i) => i !== index))
    if (editingStepIndex === index) setEditingStepIndex(null)
  }

  const updateStep = (index: number, updates: Partial<LightShowStep>) => {
    onChange(steps.map((s, i) => (i === index ? { ...s, ...updates } : s)))
  }

  const moveStep = (index: number, direction: -1 | 1) => {
    const target = index + direction
    if (target < 0 || target >= steps.length) return
    const next = [...steps]
    ;[next[index], next[target]] = [next[target], next[index]]
    onChange(next)
    if (editingStepIndex === index) setEditingStepIndex(target)
  }

  const duplicateStep = (index: number) => {
    const next = [...steps]
    next.splice(index + 1, 0, { ...steps[index] })
    onChange(next)
  }

  const toggleLightInStep = (stepIndex: number, lightId: string) => {
    const step = steps[stepIndex]
    // If currently "all", switch to specific
    if (step.lightIds.length === 1 && step.lightIds[0] === '*') {
      const allIds = lightEntries.map(([id]) => id).filter((id) => id !== lightId)
      updateStep(stepIndex, { lightIds: allIds })
      return
    }
    const has = step.lightIds.includes(lightId)
    const newIds = has
      ? step.lightIds.filter((id) => id !== lightId)
      : [...step.lightIds, lightId]
    // If all lights selected, use "*"
    if (newIds.length === lightEntries.length) {
      updateStep(stepIndex, { lightIds: ['*'] })
    } else if (newIds.length === 0) {
      updateStep(stepIndex, { lightIds: ['*'] })
    } else {
      updateStep(stepIndex, { lightIds: newIds })
    }
  }

  const isAllLights = (step: LightShowStep) =>
    step.lightIds.length === 1 && step.lightIds[0] === '*'

  const isLightSelected = (step: LightShowStep, lightId: string) =>
    isAllLights(step) || step.lightIds.includes(lightId)

  return (
    <div className="space-y-3">
      {steps.map((step, index) => {
        const rgb = xyToRGB({ x: step.xy[0], y: step.xy[1] }, step.brightness)
        const cssColor = rgbToCSS(rgb)
        const isEditing = editingStepIndex === index

        return (
          <div
            key={index}
            className="rounded-xl border border-white/10 bg-white/5 overflow-hidden"
          >
            {/* Step header — always visible */}
            <button
              onClick={() => setEditingStepIndex(isEditing ? null : index)}
              className="flex w-full items-center gap-3 p-3 text-left"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white/60 bg-white/10">
                {index + 1}
              </span>
              <div
                className="h-8 w-8 shrink-0 rounded-full border border-white/20"
                style={{ backgroundColor: cssColor }}
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white truncate">
                  {isAllLights(step)
                    ? 'All lights'
                    : `${step.lightIds.length} light${step.lightIds.length !== 1 ? 's' : ''}`}
                </p>
                <p className="text-xs text-white/40">
                  {(step.transitionTime / 10).toFixed(1)}s fade, {(step.holdTime / 1000).toFixed(1)}s hold
                </p>
              </div>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className={`text-white/30 transition-transform ${isEditing ? 'rotate-180' : ''}`}
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            {/* Step detail editor — expanded */}
            {isEditing && (
              <div className="border-t border-white/10 p-3 space-y-4">
                {/* Color selection */}
                <div>
                  <label className="text-xs font-medium text-white/50 mb-2 block">Color</label>
                  <div className="flex flex-wrap gap-2">
                    {QUICK_COLORS.map((c) => (
                      <button
                        key={c.name}
                        onClick={() => updateStep(index, { xy: c.xy })}
                        className="h-10 w-10 rounded-full border-2 transition-transform active:scale-90"
                        style={{
                          backgroundColor: rgbToCSS(xyToRGB({ x: c.xy[0], y: c.xy[1] })),
                          borderColor:
                            Math.abs(step.xy[0] - c.xy[0]) < 0.05 &&
                            Math.abs(step.xy[1] - c.xy[1]) < 0.05
                              ? 'white'
                              : 'transparent',
                        }}
                        aria-label={c.name}
                      />
                    ))}
                    <button
                      onClick={() => setShowColorPicker(true)}
                      className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-dashed border-white/20 text-white/40 text-lg"
                      aria-label="Custom color"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Brightness */}
                <div>
                  <label className="text-xs font-medium text-white/50 mb-1 block">
                    Brightness: {Math.round((step.brightness / 254) * 100)}%
                  </label>
                  <input
                    type="range"
                    min={1}
                    max={254}
                    value={step.brightness}
                    onChange={(e) => updateStep(index, { brightness: Number(e.target.value) })}
                    className="w-full accent-white"
                  />
                </div>

                {/* Transition time */}
                <div>
                  <label className="text-xs font-medium text-white/50 mb-1 block">
                    Fade: {(step.transitionTime / 10).toFixed(1)}s
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={step.transitionTime}
                    onChange={(e) => updateStep(index, { transitionTime: Number(e.target.value) })}
                    className="w-full accent-white"
                  />
                </div>

                {/* Hold time */}
                <div>
                  <label className="text-xs font-medium text-white/50 mb-1 block">
                    Hold: {(step.holdTime / 1000).toFixed(1)}s
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={10000}
                    step={100}
                    value={step.holdTime}
                    onChange={(e) => updateStep(index, { holdTime: Number(e.target.value) })}
                    className="w-full accent-white"
                  />
                </div>

                {/* Light selection */}
                {lightEntries.length > 1 && (
                  <div>
                    <label className="text-xs font-medium text-white/50 mb-2 block">Lights</label>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => updateStep(index, { lightIds: ['*'] })}
                        className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                          isAllLights(step)
                            ? 'bg-white/20 text-white'
                            : 'bg-white/5 text-white/40'
                        }`}
                      >
                        All
                      </button>
                      {lightEntries.map(([id, light]) => (
                        <button
                          key={id}
                          onClick={() => toggleLightInStep(index, id)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                            isLightSelected(step, id)
                              ? 'bg-white/20 text-white'
                              : 'bg-white/5 text-white/40'
                          }`}
                        >
                          {light.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Step actions */}
                <div className="flex gap-2 pt-1">
                  <button
                    onClick={() => moveStep(index, -1)}
                    disabled={index === 0}
                    className="rounded-lg bg-white/5 px-3 py-2 text-xs text-white/40 disabled:opacity-30"
                  >
                    Move Up
                  </button>
                  <button
                    onClick={() => moveStep(index, 1)}
                    disabled={index === steps.length - 1}
                    className="rounded-lg bg-white/5 px-3 py-2 text-xs text-white/40 disabled:opacity-30"
                  >
                    Move Down
                  </button>
                  <button
                    onClick={() => duplicateStep(index)}
                    className="rounded-lg bg-white/5 px-3 py-2 text-xs text-white/40"
                  >
                    Duplicate
                  </button>
                  <button
                    onClick={() => removeStep(index)}
                    className="ml-auto rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-400"
                  >
                    Delete
                  </button>
                </div>

                {/* Full color picker modal */}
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
                        Step {index + 1} Color
                      </h3>
                      <ColorPicker
                        currentXY={step.xy}
                        onColorChange={(xy) => updateStep(index, { xy })}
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
              </div>
            )}
          </div>
        )
      })}

      {/* Add step button */}
      <button
        onClick={addStep}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 py-4 text-sm text-white/40 active:bg-white/5"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
        Add Step
      </button>
    </div>
  )
}
