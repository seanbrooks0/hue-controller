export interface LightShowPlayerProps {
  isPlaying: boolean
  isPaused: boolean
  isLooping: boolean
  currentStepIndex: number
  totalSteps: number
  tempo: number
  showName: string
  onPlay: () => void
  onPause: () => void
  onStop: () => void
  onToggleLoop: () => void
  onTempoChange: (tempo: number) => void
}

const TEMPO_MARKS = [0.25, 0.5, 1, 1.5, 2, 3, 4]

export function LightShowPlayer({
  isPlaying,
  isPaused,
  isLooping,
  currentStepIndex,
  totalSteps,
  tempo,
  showName,
  onPlay,
  onPause,
  onStop,
  onToggleLoop,
  onTempoChange,
}: LightShowPlayerProps) {
  const progress = totalSteps > 0 ? ((currentStepIndex + 1) / totalSteps) * 100 : 0

  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-4 space-y-4">
      {/* Now playing */}
      <div className="text-center">
        <p className="text-xs text-white/40 uppercase tracking-wider">
          {isPlaying ? (isPaused ? 'Paused' : 'Now Playing') : 'Ready'}
        </p>
        <p className="mt-1 text-sm font-medium text-white truncate">{showName}</p>
      </div>

      {/* Progress bar */}
      {totalSteps > 0 && (
        <div className="space-y-1">
          <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-white/40 transition-all duration-300"
              style={{ width: `${isPlaying ? progress : 0}%` }}
            />
          </div>
          <p className="text-right text-xs text-white/30">
            {isPlaying ? `Step ${currentStepIndex + 1} / ${totalSteps}` : `${totalSteps} steps`}
          </p>
        </div>
      )}

      {/* Transport controls */}
      <div className="flex items-center justify-center gap-4">
        {/* Loop toggle */}
        <button
          onClick={onToggleLoop}
          className={`flex h-12 w-12 items-center justify-center rounded-full transition-colors ${
            isLooping ? 'bg-white/20 text-white' : 'bg-white/5 text-white/30'
          }`}
          aria-label={isLooping ? 'Disable loop' : 'Enable loop'}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="17 1 21 5 17 9" />
            <path d="M3 11V9a4 4 0 0 1 4-4h14" />
            <polyline points="7 23 3 19 7 15" />
            <path d="M21 13v2a4 4 0 0 1-4 4H3" />
          </svg>
        </button>

        {/* Stop */}
        <button
          onClick={onStop}
          disabled={!isPlaying}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-white/5 text-white/40 disabled:opacity-30"
          aria-label="Stop"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <rect x="4" y="4" width="16" height="16" rx="2" />
          </svg>
        </button>

        {/* Play / Pause */}
        <button
          onClick={isPlaying && !isPaused ? onPause : onPlay}
          disabled={totalSteps === 0}
          className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 text-white transition-colors active:bg-white/30 disabled:opacity-30"
          aria-label={isPlaying && !isPaused ? 'Pause' : 'Play'}
        >
          {isPlaying && !isPaused ? (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <rect x="5" y="4" width="5" height="16" rx="1" />
              <rect x="14" y="4" width="5" height="16" rx="1" />
            </svg>
          ) : (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="6 3 20 12 6 21" />
            </svg>
          )}
        </button>

        {/* Tempo display (placeholder for spacing symmetry) */}
        <div className="h-12 w-12" />
        <div className="h-12 w-12" />
      </div>

      {/* Tempo control */}
      <div>
        <label className="text-xs font-medium text-white/50 mb-2 block text-center">
          Tempo: {tempo}x
        </label>
        <div className="flex items-center justify-center gap-1">
          {TEMPO_MARKS.map((t) => (
            <button
              key={t}
              onClick={() => onTempoChange(t)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                tempo === t
                  ? 'bg-white/20 text-white'
                  : 'bg-white/5 text-white/30'
              }`}
            >
              {t}x
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
