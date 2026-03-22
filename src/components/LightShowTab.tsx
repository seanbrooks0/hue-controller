import { useState, useCallback } from 'react'
import type { HueLight, LightShow, LightShowStep } from '../types/hue'
import type { UseLightShowReturn } from '../hooks/useLightShow'
import { saveLightShow, deleteLightShow, loadLightShows } from '../utils/storage'
import { PRESETS } from '../utils/presets'
import { LightShowEditor } from './LightShowEditor'
import { LightShowPlayer } from './LightShowPlayer'

export interface LightShowTabProps {
  lights: Record<string, HueLight>
  player: UseLightShowReturn
}

type View = 'list' | 'editor' | 'playing'

export function LightShowTab({ lights, player }: LightShowTabProps) {
  const [view, setView] = useState<View>('list')
  const [savedShows, setSavedShows] = useState<LightShow[]>(() => loadLightShows())
  const [editingShow, setEditingShow] = useState<LightShow | null>(null)
  const [showName, setShowName] = useState('')
  const [editSteps, setEditSteps] = useState<LightShowStep[]>([])

  const startNewShow = useCallback(() => {
    setEditingShow(null)
    setShowName('')
    setEditSteps([])
    setView('editor')
  }, [])

  const editShow = useCallback((show: LightShow) => {
    setEditingShow(show)
    setShowName(show.name)
    setEditSteps([...show.steps.map((s) => ({ ...s }))])
    setView('editor')
  }, [])

  const playShow = useCallback(
    (show: LightShow) => {
      player.loadShow(show)
      player.play()
      setView('playing')
    },
    [player]
  )

  const saveCurrentShow = useCallback(() => {
    if (!showName.trim() || editSteps.length === 0) return

    const show: LightShow = {
      id: editingShow?.id ?? `show-${Date.now()}`,
      name: showName.trim(),
      steps: editSteps,
      loop: editingShow?.loop ?? true,
      createdAt: editingShow?.createdAt ?? Date.now(),
    }

    saveLightShow(show)
    setSavedShows(loadLightShows())
    setView('list')
  }, [showName, editSteps, editingShow])

  const handleDelete = useCallback(
    (showId: string) => {
      deleteLightShow(showId)
      setSavedShows(loadLightShows())
      if (player.currentShow?.id === showId) {
        player.stop()
      }
    },
    [player]
  )

  const backToList = useCallback(() => {
    player.stop()
    setView('list')
  }, [player])

  const isPreset = (show: LightShow) => show.id.startsWith('preset-')

  // ── List View ──────────────────────────────────────────────────────────────
  if (view === 'list') {
    return (
      <div className="px-4 pb-24 pt-6">
        <h2 className="text-xl font-bold text-white">Light Show</h2>

        {/* Presets */}
        <h3 className="mt-6 text-xs font-medium uppercase tracking-wider text-white/40">
          Presets
        </h3>
        <div className="mt-2 space-y-2">
          {PRESETS.map((show) => (
            <ShowCard
              key={show.id}
              show={show}
              isPreset
              onPlay={() => playShow(show)}
              onEdit={() => editShow(show)}
            />
          ))}
        </div>

        {/* Saved shows */}
        <h3 className="mt-6 text-xs font-medium uppercase tracking-wider text-white/40">
          My Shows
        </h3>
        {savedShows.length === 0 ? (
          <p className="mt-3 text-sm text-white/30">
            No saved shows yet. Create one below.
          </p>
        ) : (
          <div className="mt-2 space-y-2">
            {savedShows.map((show) => (
              <ShowCard
                key={show.id}
                show={show}
                onPlay={() => playShow(show)}
                onEdit={() => editShow(show)}
                onDelete={() => handleDelete(show.id)}
              />
            ))}
          </div>
        )}

        {/* Create new */}
        <button
          onClick={startNewShow}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 py-4 text-sm text-white/40 active:bg-white/5"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Create New Show
        </button>
      </div>
    )
  }

  // ── Editor View ────────────────────────────────────────────────────────────
  if (view === 'editor') {
    return (
      <div className="px-4 pb-24 pt-6">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setView('list')}
            className="text-sm text-white/50 active:text-white/80"
          >
            Cancel
          </button>
          <h2 className="text-lg font-bold text-white">
            {editingShow ? 'Edit Show' : 'New Show'}
          </h2>
          <button
            onClick={saveCurrentShow}
            disabled={!showName.trim() || editSteps.length === 0}
            className="text-sm font-medium text-white disabled:text-white/20"
          >
            {isPreset(editingShow ?? { id: '' } as LightShow) ? 'Save Copy' : 'Save'}
          </button>
        </div>

        {/* Show name */}
        <input
          type="text"
          value={showName}
          onChange={(e) => setShowName(e.target.value)}
          placeholder="Show name..."
          className="mt-4 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-white/30 outline-none focus:border-white/20"
        />

        {/* Steps editor */}
        <div className="mt-4">
          <LightShowEditor
            steps={editSteps}
            lights={lights}
            onChange={setEditSteps}
          />
        </div>

        {/* Preview button */}
        {editSteps.length > 0 && (
          <button
            onClick={() => {
              const previewShow: LightShow = {
                id: 'preview',
                name: showName || 'Preview',
                steps: editSteps,
                loop: true,
                createdAt: 0,
              }
              player.loadShow(previewShow)
              player.play()
              setView('playing')
            }}
            className="mt-4 w-full rounded-xl bg-white/10 py-3 text-sm font-medium text-white active:bg-white/20"
          >
            Preview
          </button>
        )}
      </div>
    )
  }

  // ── Playing View ───────────────────────────────────────────────────────────
  return (
    <div className="px-4 pb-24 pt-6">
      <div className="flex items-center justify-between">
        <button
          onClick={backToList}
          className="text-sm text-white/50 active:text-white/80"
        >
          Back
        </button>
        <h2 className="text-lg font-bold text-white">Now Playing</h2>
        <div className="w-10" />
      </div>

      <div className="mt-6">
        <LightShowPlayer
          isPlaying={player.isPlaying}
          isPaused={player.isPaused}
          isLooping={player.isLooping}
          currentStepIndex={player.currentStepIndex}
          totalSteps={player.currentShow?.steps.length ?? 0}
          tempo={player.tempo}
          showName={player.currentShow?.name ?? ''}
          onPlay={player.play}
          onPause={player.pause}
          onStop={player.stop}
          onToggleLoop={player.toggleLoop}
          onTempoChange={player.setTempo}
        />
      </div>
    </div>
  )
}

// ── ShowCard sub-component ─────────────────────────────────────────────────

interface ShowCardProps {
  show: LightShow
  isPreset?: boolean
  onPlay: () => void
  onEdit: () => void
  onDelete?: () => void
}

function ShowCard({ show, isPreset, onPlay, onEdit, onDelete }: ShowCardProps) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
      {/* Play button */}
      <button
        onClick={onPlay}
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/10 text-white active:bg-white/20"
        aria-label={`Play ${show.name}`}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <polygon points="6 3 20 12 6 21" />
        </svg>
      </button>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-white truncate">{show.name}</p>
        <p className="text-xs text-white/40">
          {show.steps.length} step{show.steps.length !== 1 ? 's' : ''}
          {show.loop ? ' · Loop' : ''}
        </p>
      </div>

      {/* Actions */}
      <button
        onClick={onEdit}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white/30 active:text-white/60"
        aria-label={`Edit ${show.name}`}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
        </svg>
      </button>

      {!isPreset && onDelete && (
        <button
          onClick={onDelete}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-red-400/40 active:text-red-400/80"
          aria-label={`Delete ${show.name}`}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          </svg>
        </button>
      )}
    </div>
  )
}
