import type { LightShow } from '../types/hue'

const KEYS = {
  BRIDGE_IP: 'hue_bridge_ip',
  USERNAME: 'hue_username',
  LIGHT_SHOWS: 'hue_light_shows',
  PREFERENCES: 'hue_preferences',
} as const

// ── Bridge Connection ───────────────────────────────────────────────────────

export function saveBridgeConnection(bridgeIp: string, username: string): void {
  localStorage.setItem(KEYS.BRIDGE_IP, bridgeIp)
  localStorage.setItem(KEYS.USERNAME, username)
}

export function loadBridgeConnection(): { bridgeIp: string; username: string } | null {
  const bridgeIp = localStorage.getItem(KEYS.BRIDGE_IP)
  const username = localStorage.getItem(KEYS.USERNAME)
  if (bridgeIp && username) {
    return { bridgeIp, username }
  }
  return null
}

export function clearBridgeConnection(): void {
  localStorage.removeItem(KEYS.BRIDGE_IP)
  localStorage.removeItem(KEYS.USERNAME)
}

// ── Light Shows ─────────────────────────────────────────────────────────────

export function saveLightShows(shows: LightShow[]): void {
  localStorage.setItem(KEYS.LIGHT_SHOWS, JSON.stringify(shows))
}

export function loadLightShows(): LightShow[] {
  const raw = localStorage.getItem(KEYS.LIGHT_SHOWS)
  if (!raw) return []
  try {
    return JSON.parse(raw) as LightShow[]
  } catch {
    return []
  }
}

export function saveLightShow(show: LightShow): void {
  const shows = loadLightShows()
  const index = shows.findIndex((s) => s.id === show.id)
  if (index >= 0) {
    shows[index] = show
  } else {
    shows.push(show)
  }
  saveLightShows(shows)
}

export function deleteLightShow(showId: string): void {
  const shows = loadLightShows().filter((s) => s.id !== showId)
  saveLightShows(shows)
}

// ── User Preferences ────────────────────────────────────────────────────────

export interface UserPreferences {
  pollingInterval?: number
}

export function savePreferences(prefs: UserPreferences): void {
  localStorage.setItem(KEYS.PREFERENCES, JSON.stringify(prefs))
}

export function loadPreferences(): UserPreferences {
  const raw = localStorage.getItem(KEYS.PREFERENCES)
  if (!raw) return {}
  try {
    return JSON.parse(raw) as UserPreferences
  } catch {
    return {}
  }
}
