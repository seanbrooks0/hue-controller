import type { LightShow } from '../types/hue'
import { hsbToRGB, rgbToXY } from './colorConversion'

function xy(h: number, s: number = 100): [number, number] {
  const rgb = hsbToRGB({ h, s, b: 100 })
  const c = rgbToXY(rgb)
  return [c.x, c.y]
}

export const PRESETS: LightShow[] = [
  {
    id: 'preset-party',
    name: 'Party',
    loop: true,
    createdAt: 0,
    steps: [
      { lightIds: ['*'], xy: xy(0), brightness: 254, transitionTime: 3, holdTime: 500 },
      { lightIds: ['*'], xy: xy(240), brightness: 254, transitionTime: 3, holdTime: 500 },
      { lightIds: ['*'], xy: xy(120), brightness: 254, transitionTime: 3, holdTime: 500 },
      { lightIds: ['*'], xy: xy(300), brightness: 254, transitionTime: 3, holdTime: 500 },
      { lightIds: ['*'], xy: xy(60), brightness: 254, transitionTime: 3, holdTime: 500 },
    ],
  },
  {
    id: 'preset-chill',
    name: 'Chill',
    loop: true,
    createdAt: 0,
    steps: [
      { lightIds: ['*'], xy: xy(240, 40), brightness: 120, transitionTime: 40, holdTime: 5000 },
      { lightIds: ['*'], xy: xy(260, 50), brightness: 100, transitionTime: 40, holdTime: 5000 },
      { lightIds: ['*'], xy: xy(220, 30), brightness: 140, transitionTime: 40, holdTime: 5000 },
      { lightIds: ['*'], xy: xy(200, 40), brightness: 110, transitionTime: 40, holdTime: 5000 },
    ],
  },
  {
    id: 'preset-sunset',
    name: 'Sunset',
    loop: true,
    createdAt: 0,
    steps: [
      { lightIds: ['*'], xy: xy(30), brightness: 254, transitionTime: 30, holdTime: 4000 },
      { lightIds: ['*'], xy: xy(15), brightness: 200, transitionTime: 30, holdTime: 4000 },
      { lightIds: ['*'], xy: xy(0), brightness: 180, transitionTime: 30, holdTime: 4000 },
      { lightIds: ['*'], xy: xy(340), brightness: 140, transitionTime: 30, holdTime: 4000 },
      { lightIds: ['*'], xy: xy(20), brightness: 220, transitionTime: 30, holdTime: 4000 },
    ],
  },
  {
    id: 'preset-disco',
    name: 'Disco',
    loop: true,
    createdAt: 0,
    steps: [
      { lightIds: ['*'], xy: xy(0), brightness: 254, transitionTime: 1, holdTime: 200 },
      { lightIds: ['*'], xy: xy(60), brightness: 254, transitionTime: 1, holdTime: 200 },
      { lightIds: ['*'], xy: xy(120), brightness: 254, transitionTime: 1, holdTime: 200 },
      { lightIds: ['*'], xy: xy(180), brightness: 254, transitionTime: 1, holdTime: 200 },
      { lightIds: ['*'], xy: xy(240), brightness: 254, transitionTime: 1, holdTime: 200 },
      { lightIds: ['*'], xy: xy(300), brightness: 254, transitionTime: 1, holdTime: 200 },
    ],
  },
  {
    id: 'preset-candle',
    name: 'Candle Flicker',
    loop: true,
    createdAt: 0,
    steps: [
      { lightIds: ['*'], xy: xy(30, 90), brightness: 140, transitionTime: 5, holdTime: 800 },
      { lightIds: ['*'], xy: xy(25, 95), brightness: 100, transitionTime: 3, holdTime: 400 },
      { lightIds: ['*'], xy: xy(35, 85), brightness: 160, transitionTime: 4, holdTime: 600 },
      { lightIds: ['*'], xy: xy(28, 92), brightness: 120, transitionTime: 3, holdTime: 500 },
      { lightIds: ['*'], xy: xy(32, 88), brightness: 150, transitionTime: 5, holdTime: 700 },
      { lightIds: ['*'], xy: xy(26, 94), brightness: 90, transitionTime: 2, holdTime: 300 },
    ],
  },
]
