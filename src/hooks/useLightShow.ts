import { useState, useCallback, useRef, useEffect } from 'react'
import { setLightState } from '../utils/hueApi'
import type { LightShow, LightShowStep } from '../types/hue'

export interface UseLightShowReturn {
  currentShow: LightShow | null
  isPlaying: boolean
  isPaused: boolean
  isLooping: boolean
  currentStepIndex: number
  tempo: number
  play: () => void
  pause: () => void
  stop: () => void
  toggleLoop: () => void
  setTempo: (tempo: number) => void
  loadShow: (show: LightShow) => void
}

export function useLightShow(
  bridgeIp: string | null,
  username: string | null,
  allLightIds: string[]
): UseLightShowReturn {
  const [currentShow, setCurrentShow] = useState<LightShow | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [isLooping, setIsLooping] = useState(false)
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const [tempo, setTempoState] = useState(1) // 0.25x to 4x multiplier

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const isPlayingRef = useRef(false)
  const isPausedRef = useRef(false)
  const isLoopingRef = useRef(false)
  const tempoRef = useRef(1)
  const showRef = useRef<LightShow | null>(null)
  const stepIndexRef = useRef(0)
  const allLightIdsRef = useRef(allLightIds)
  const executeStepRef = useRef<(stepIndex: number) => void>(() => {})

  // Keep refs in sync
  useEffect(() => {
    allLightIdsRef.current = allLightIds
  }, [allLightIds])

  const clearTimeout_ = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
  }, [])

  const sendStepCommands = useCallback(
    async (step: LightShowStep) => {
      if (!bridgeIp || !username) return

      // Resolve "*" to all available lights
      const ids =
        step.lightIds.length === 1 && step.lightIds[0] === '*'
          ? allLightIdsRef.current
          : step.lightIds

      const command = {
        on: true,
        bri: step.brightness,
        xy: step.xy,
        transitiontime: step.transitionTime,
      }

      // Send to all lights in the step (stagger if many)
      for (let i = 0; i < ids.length; i++) {
        if (i > 0 && i % 10 === 0) {
          await new Promise((r) => setTimeout(r, 100))
        }
        setLightState(bridgeIp, username, ids[i], command).catch(() => {})
      }
    },
    [bridgeIp, username]
  )

  const executeStep = useCallback(
    (stepIndex: number) => {
      const show = showRef.current
      if (!show || !isPlayingRef.current || isPausedRef.current) return

      if (stepIndex >= show.steps.length) {
        if (isLoopingRef.current) {
          // Loop back to start
          stepIndexRef.current = 0
          setCurrentStepIndex(0)
          executeStepRef.current(0)
        } else {
          // Show complete
          isPlayingRef.current = false
          setIsPlaying(false)
          stepIndexRef.current = 0
          setCurrentStepIndex(0)
        }
        return
      }

      const step = show.steps[stepIndex]
      stepIndexRef.current = stepIndex
      setCurrentStepIndex(stepIndex)

      // Send commands for this step
      sendStepCommands(step)

      // Wait for transition + hold, then advance
      const transitionMs = step.transitionTime * 100 // deciseconds to ms
      const holdMs = step.holdTime
      const totalMs = (transitionMs + holdMs) / tempoRef.current

      timeoutRef.current = setTimeout(() => {
        executeStepRef.current(stepIndex + 1)
      }, totalMs)
    },
    [sendStepCommands]
  )

  // Keep executeStep ref in sync
  useEffect(() => {
    executeStepRef.current = executeStep
  }, [executeStep])

  const play = useCallback(() => {
    const show = showRef.current
    if (!show || show.steps.length === 0) return

    if (isPausedRef.current) {
      // Resume from current step
      isPausedRef.current = false
      setIsPaused(false)
      executeStepRef.current(stepIndexRef.current)
      return
    }

    isPlayingRef.current = true
    isPausedRef.current = false
    setIsPlaying(true)
    setIsPaused(false)
    stepIndexRef.current = 0
    setCurrentStepIndex(0)
    executeStepRef.current(0)
  }, [])

  const pause = useCallback(() => {
    clearTimeout_()
    isPausedRef.current = true
    setIsPaused(true)
  }, [clearTimeout_])

  const stop = useCallback(() => {
    clearTimeout_()
    isPlayingRef.current = false
    isPausedRef.current = false
    setIsPlaying(false)
    setIsPaused(false)
    stepIndexRef.current = 0
    setCurrentStepIndex(0)
  }, [clearTimeout_])

  const toggleLoop = useCallback(() => {
    setIsLooping((prev) => {
      isLoopingRef.current = !prev
      return !prev
    })
  }, [])

  const setTempo = useCallback((value: number) => {
    tempoRef.current = value
    setTempoState(value)
  }, [])

  const loadShow = useCallback(
    (show: LightShow) => {
      stop()
      showRef.current = show
      setCurrentShow(show)
      setIsLooping(show.loop)
      isLoopingRef.current = show.loop
    },
    [stop]
  )

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearTimeout_()
    }
  }, [clearTimeout_])

  return {
    currentShow,
    isPlaying,
    isPaused,
    isLooping,
    currentStepIndex,
    tempo,
    play,
    pause,
    stop,
    toggleLoop,
    setTempo,
    loadShow,
  }
}
