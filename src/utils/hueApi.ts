import type {
  HueLight,
  HueGroup,
  HueBridgeConfig,
  HueApiResponse,
  LightStateCommand,
  DiscoveredBridge,
} from '../types/hue'
import {
  HueLightsResponseSchema,
  DiscoveryResponseSchema,
  HueApiResponseArraySchema,
} from '../types/hue'

/**
 * Determine the base URL scheme for bridge communication.
 * If the app is served over HTTPS (Vercel), use HTTPS to avoid mixed-content blocking.
 * If served locally over HTTP, use HTTP (no cert issues).
 */
function getBridgeBaseUrl(bridgeIp: string): string {
  const scheme = window.location.protocol === 'https:' ? 'https' : 'http'
  return `${scheme}://${bridgeIp}`
}

/**
 * Wrapper around fetch that handles the bridge's self-signed cert scenario.
 * The bridge's HTTPS cert must be accepted by the user beforehand.
 */
async function bridgeFetch(url: string, options?: RequestInit): Promise<Response> {
  const response = await fetch(url, options)
  if (!response.ok) {
    throw new Error(`Bridge request failed: ${response.status} ${response.statusText}`)
  }
  return response
}

// ── Discovery ───────────────────────────────────────────────────────────────

export async function discoverBridges(): Promise<DiscoveredBridge[]> {
  const response = await fetch('https://discovery.meethue.com/')
  const data: unknown = await response.json()
  return DiscoveryResponseSchema.parse(data)
}

// ── Registration ────────────────────────────────────────────────────────────

export async function registerUser(
  bridgeIp: string,
  deviceType: string = 'hue-controller#browser'
): Promise<string> {
  const baseUrl = getBridgeBaseUrl(bridgeIp)
  const response = await bridgeFetch(`${baseUrl}/api`, {
    method: 'POST',
    body: JSON.stringify({ devicetype: deviceType }),
  })

  const data: unknown = await response.json()
  const parsed = HueApiResponseArraySchema.parse(data)

  for (const item of parsed) {
    if ('error' in item) {
      throw new Error(item.error.description)
    }
    if ('success' in item && 'username' in item.success) {
      return item.success.username as string
    }
  }

  throw new Error('Unexpected response from bridge during registration')
}

// ── Lights ──────────────────────────────────────────────────────────────────

export async function getAllLights(
  bridgeIp: string,
  username: string
): Promise<Record<string, HueLight>> {
  const baseUrl = getBridgeBaseUrl(bridgeIp)
  const response = await bridgeFetch(`${baseUrl}/api/${username}/lights`)
  const data: unknown = await response.json()
  return HueLightsResponseSchema.parse(data)
}

export async function getLight(
  bridgeIp: string,
  username: string,
  lightId: string
): Promise<HueLight> {
  const baseUrl = getBridgeBaseUrl(bridgeIp)
  const response = await bridgeFetch(`${baseUrl}/api/${username}/lights/${lightId}`)
  const data: unknown = await response.json()
  return data as HueLight
}

export async function setLightState(
  bridgeIp: string,
  username: string,
  lightId: string,
  state: LightStateCommand
): Promise<HueApiResponse[]> {
  const baseUrl = getBridgeBaseUrl(bridgeIp)
  const response = await bridgeFetch(
    `${baseUrl}/api/${username}/lights/${lightId}/state`,
    {
      method: 'PUT',
      body: JSON.stringify(state),
    }
  )
  const data: unknown = await response.json()
  return HueApiResponseArraySchema.parse(data)
}

// ── Groups ──────────────────────────────────────────────────────────────────

export async function getAllGroups(
  bridgeIp: string,
  username: string
): Promise<Record<string, HueGroup>> {
  const baseUrl = getBridgeBaseUrl(bridgeIp)
  const response = await bridgeFetch(`${baseUrl}/api/${username}/groups`)
  return response.json() as Promise<Record<string, HueGroup>>
}

export async function setGroupAction(
  bridgeIp: string,
  username: string,
  groupId: string,
  action: LightStateCommand
): Promise<HueApiResponse[]> {
  const baseUrl = getBridgeBaseUrl(bridgeIp)
  const response = await bridgeFetch(
    `${baseUrl}/api/${username}/groups/${groupId}/action`,
    {
      method: 'PUT',
      body: JSON.stringify(action),
    }
  )
  const data: unknown = await response.json()
  return HueApiResponseArraySchema.parse(data)
}

// ── Bridge Config ───────────────────────────────────────────────────────────

export async function getBridgeConfig(
  bridgeIp: string,
  username: string
): Promise<HueBridgeConfig> {
  const baseUrl = getBridgeBaseUrl(bridgeIp)
  const response = await bridgeFetch(`${baseUrl}/api/${username}/config`)
  return response.json() as Promise<HueBridgeConfig>
}

// ── Connection Test ─────────────────────────────────────────────────────────

export type ConnectionTestResult = 'ok' | 'unreachable' | 'unauthorized'

export async function testConnection(
  bridgeIp: string,
  username: string
): Promise<ConnectionTestResult> {
  try {
    const baseUrl = getBridgeBaseUrl(bridgeIp)
    const response = await bridgeFetch(`${baseUrl}/api/${username}/config`)
    const data: unknown = await response.json()
    // Bridge returns array with error object for unauthorized users
    if (Array.isArray(data) && data.length > 0 && data[0]?.error?.type === 1) {
      return 'unauthorized'
    }
    return 'ok'
  } catch {
    return 'unreachable'
  }
}
