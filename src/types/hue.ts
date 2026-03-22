import { z } from 'zod/v4'

// ── Light State ─────────────────────────────────────────────────────────────

export interface HueLightState {
  on: boolean
  bri: number          // 0-254
  hue?: number         // 0-65535
  sat?: number         // 0-254
  effect?: 'none' | 'colorloop'
  xy?: [number, number] // CIE 1931 color space
  ct?: number          // 153-500 mirek
  alert?: 'none' | 'select' | 'lselect'
  colormode?: 'hs' | 'xy' | 'ct'
  mode?: string
  reachable: boolean
  transitiontime?: number // multiples of 100ms
}

export interface HueLight {
  state: HueLightState
  type: string
  name: string
  modelid: string
  manufacturername: string
  productname?: string
  uniqueid: string
  swversion: string
}

// ── Groups ──────────────────────────────────────────────────────────────────

export interface HueGroupAction {
  on: boolean
  bri: number
  hue?: number
  sat?: number
  effect?: 'none' | 'colorloop'
  xy?: [number, number]
  ct?: number
  alert?: 'none' | 'select' | 'lselect'
  colormode?: 'hs' | 'xy' | 'ct'
}

export interface HueGroup {
  name: string
  lights: string[]
  type: string
  state: { all_on: boolean; any_on: boolean }
  action: HueGroupAction
}

// ── Bridge Config ───────────────────────────────────────────────────────────

export interface HueBridgeConfig {
  name: string
  datastoreversion: string
  swversion: string
  apiversion: string
  mac: string
  bridgeid: string
  factorynew: boolean
  replacesbridgeid: string | null
  modelid: string
  starterkitid: string
}

// ── API Responses ───────────────────────────────────────────────────────────

export interface HueApiSuccess {
  success: Record<string, unknown>
}

export interface HueApiError {
  error: {
    type: number
    address: string
    description: string
  }
}

export type HueApiResponse = HueApiSuccess | HueApiError

// ── Bridge Discovery ────────────────────────────────────────────────────────

export interface DiscoveredBridge {
  id: string
  internalipaddress: string
  port?: number
}

// ── Light Show ──────────────────────────────────────────────────────────────

export interface LightShowStep {
  lightIds: string[]
  xy: [number, number]
  brightness: number       // 0-254
  transitionTime: number   // deciseconds (100ms units)
  holdTime: number         // milliseconds to hold before next step
}

export interface LightShow {
  id: string
  name: string
  steps: LightShowStep[]
  loop: boolean
  createdAt: number
}

// ── Light State Command (for PUT requests) ──────────────────────────────────

export interface LightStateCommand {
  on?: boolean
  bri?: number
  hue?: number
  sat?: number
  xy?: [number, number]
  ct?: number
  alert?: 'none' | 'select' | 'lselect'
  effect?: 'none' | 'colorloop'
  transitiontime?: number
}

// ── Zod Schemas for API Response Validation ─────────────────────────────────

export const HueLightStateSchema = z.object({
  on: z.boolean(),
  bri: z.number(),
  hue: z.number().optional(),
  sat: z.number().optional(),
  effect: z.enum(['none', 'colorloop']).optional(),
  xy: z.tuple([z.number(), z.number()]).optional(),
  ct: z.number().optional(),
  alert: z.enum(['none', 'select', 'lselect']).optional(),
  colormode: z.enum(['hs', 'xy', 'ct']).optional(),
  mode: z.string().optional(),
  reachable: z.boolean(),
})

export const HueLightSchema = z.object({
  state: HueLightStateSchema,
  type: z.string(),
  name: z.string(),
  modelid: z.string(),
  manufacturername: z.string(),
  productname: z.string().optional(),
  uniqueid: z.string(),
  swversion: z.string(),
})

export const HueLightsResponseSchema = z.record(z.string(), HueLightSchema)

export const DiscoveredBridgeSchema = z.object({
  id: z.string(),
  internalipaddress: z.string(),
  port: z.number().optional(),
})

export const DiscoveryResponseSchema = z.array(DiscoveredBridgeSchema)

export const HueApiErrorSchema = z.object({
  error: z.object({
    type: z.number(),
    address: z.string(),
    description: z.string(),
  }),
})

export const HueApiSuccessSchema = z.object({
  success: z.record(z.string(), z.unknown()),
})

export const HueApiResponseSchema = z.union([HueApiSuccessSchema, HueApiErrorSchema])

export const HueApiResponseArraySchema = z.array(HueApiResponseSchema)
