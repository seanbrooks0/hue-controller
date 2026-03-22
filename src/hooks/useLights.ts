import { useState, useEffect, useCallback, useRef } from 'react'
import { getAllLights, setLightState } from '../utils/hueApi'
import type { HueLight, LightStateCommand } from '../types/hue'

function lightsChanged(
  prev: Record<string, HueLight>,
  next: Record<string, HueLight>
): boolean {
  const prevKeys = Object.keys(prev)
  const nextKeys = Object.keys(next)
  if (prevKeys.length !== nextKeys.length) return true
  for (const key of nextKeys) {
    if (!prev[key]) return true
    const ps = prev[key].state
    const ns = next[key].state
    if (
      ps.on !== ns.on ||
      ps.bri !== ns.bri ||
      ps.reachable !== ns.reachable ||
      ps.colormode !== ns.colormode ||
      ps.xy?.[0] !== ns.xy?.[0] ||
      ps.xy?.[1] !== ns.xy?.[1] ||
      ps.ct !== ns.ct ||
      prev[key].name !== next[key].name
    ) return true
  }
  return false
}

export interface UseLightsReturn {
  lights: Record<string, HueLight>
  loading: boolean
  error: string | null
  toggleLight: (id: string) => Promise<void>
  setBrightness: (id: string, brightness: number) => Promise<void>
  setColor: (id: string, xy: [number, number]) => Promise<void>
  setGroupOn: (ids: string[], on: boolean) => Promise<void>
  setGroupBrightness: (ids: string[], brightness: number) => Promise<void>
  setGroupColor: (ids: string[], xy: [number, number]) => Promise<void>
}

const POLL_INTERVAL = 1500

export function useLights(
  bridgeIp: string | null,
  username: string | null
): UseLightsReturn {
  const [lights, setLights] = useState<Record<string, HueLight>>({})
  const [loading, setLoading] = useState(!!(bridgeIp && username))
  const [error, setError] = useState<string | null>(null)
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const isMountedRef = useRef(true)

  const fetchLights = useCallback(async () => {
    if (!bridgeIp || !username) return

    try {
      const data = await getAllLights(bridgeIp, username)
      if (isMountedRef.current) {
        setLights((prev) => lightsChanged(prev, data) ? data : prev)
        setLoading(false)
        setError(null)
      }
    } catch {
      if (isMountedRef.current) {
        setError('Failed to fetch lights.')
        setLoading(false)
      }
    }
  }, [bridgeIp, username])

  // Initial fetch + polling
  useEffect(() => {
    isMountedRef.current = true

    if (!bridgeIp || !username) {
      return
    }

    // Use interval for both initial fetch and polling (first tick is immediate via setTimeout 0)
    const initialFetch = setTimeout(fetchLights, 0)
    pollRef.current = setInterval(fetchLights, POLL_INTERVAL)

    return () => {
      clearTimeout(initialFetch)
      isMountedRef.current = false
      if (pollRef.current) {
        clearInterval(pollRef.current)
        pollRef.current = null
      }
    }
  }, [bridgeIp, username, fetchLights])

  const sendCommand = useCallback(
    async (id: string, command: LightStateCommand) => {
      if (!bridgeIp || !username) return

      // Optimistic update
      setLights((prev) => {
        const light = prev[id]
        if (!light) return prev
        return {
          ...prev,
          [id]: {
            ...light,
            state: { ...light.state, ...command },
          },
        }
      })

      try {
        await setLightState(bridgeIp, username, id, command)
      } catch {
        // Revert on failure by re-fetching
        await fetchLights()
      }
    },
    [bridgeIp, username, fetchLights]
  )

  const toggleLight = useCallback(
    async (id: string) => {
      const light = lights[id]
      if (!light) return
      await sendCommand(id, { on: !light.state.on })
    },
    [lights, sendCommand]
  )

  const setBrightness = useCallback(
    async (id: string, brightness: number) => {
      const bri = Math.round(Math.max(1, Math.min(254, brightness)))
      await sendCommand(id, { bri, on: true })
    },
    [sendCommand]
  )

  const setColor = useCallback(
    async (id: string, xy: [number, number]) => {
      await sendCommand(id, { xy, on: true })
    },
    [sendCommand]
  )

  const sendGroupCommand = useCallback(
    async (ids: string[], command: LightStateCommand) => {
      if (!bridgeIp || !username) return

      // Optimistic update for all selected lights
      setLights((prev) => {
        const next = { ...prev }
        for (const id of ids) {
          const light = next[id]
          if (light) {
            next[id] = {
              ...light,
              state: { ...light.state, ...command },
            }
          }
        }
        return next
      })

      // Send commands with ~100ms stagger to respect rate limits
      try {
        for (let i = 0; i < ids.length; i++) {
          if (i > 0 && i % 10 === 0) {
            await new Promise((r) => setTimeout(r, 100))
          }
          setLightState(bridgeIp, username, ids[i], command).catch(() => {})
        }
      } catch {
        await fetchLights()
      }
    },
    [bridgeIp, username, fetchLights]
  )

  const setGroupOn = useCallback(
    async (ids: string[], on: boolean) => {
      await sendGroupCommand(ids, { on })
    },
    [sendGroupCommand]
  )

  const setGroupBrightness = useCallback(
    async (ids: string[], brightness: number) => {
      const bri = Math.round(Math.max(1, Math.min(254, brightness)))
      await sendGroupCommand(ids, { bri, on: true })
    },
    [sendGroupCommand]
  )

  const setGroupColor = useCallback(
    async (ids: string[], xy: [number, number]) => {
      await sendGroupCommand(ids, { xy, on: true })
    },
    [sendGroupCommand]
  )

  return {
    lights,
    loading,
    error,
    toggleLight,
    setBrightness,
    setColor,
    setGroupOn,
    setGroupBrightness,
    setGroupColor,
  }
}
