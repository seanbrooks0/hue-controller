export interface RGB {
  r: number
  g: number
  b: number
}

export interface XY {
  x: number
  y: number
}

export interface HSB {
  h: number
  s: number
  b: number
}

/**
 * Convert RGB (0-255) to CIE 1931 XY color space.
 * Uses the wide gamut D65 conversion matrix recommended by Philips.
 */
export function rgbToXY(rgb: RGB): XY {
  let r = rgb.r / 255
  let g = rgb.g / 255
  let b = rgb.b / 255

  // Apply gamma correction
  r = r > 0.04045 ? Math.pow((r + 0.055) / 1.055, 2.4) : r / 12.92
  g = g > 0.04045 ? Math.pow((g + 0.055) / 1.055, 2.4) : g / 12.92
  b = b > 0.04045 ? Math.pow((b + 0.055) / 1.055, 2.4) : b / 12.92

  // Wide gamut D65 conversion
  const X = r * 0.664511 + g * 0.154324 + b * 0.162028
  const Y = r * 0.283881 + g * 0.668433 + b * 0.047685
  const Z = r * 0.000088 + g * 0.072310 + b * 0.986039

  const sum = X + Y + Z
  if (sum === 0) {
    return { x: 0.3127, y: 0.3290 } // D65 white point
  }

  return {
    x: X / sum,
    y: Y / sum,
  }
}

/**
 * Convert CIE 1931 XY to RGB (0-255).
 * Brightness from the Hue API (0-254) maps to Y luminance.
 */
export function xyToRGB(xy: XY, brightness: number = 254): RGB {
  const Y = brightness / 254
  const X = (Y / xy.y) * xy.x
  const Z = (Y / xy.y) * (1 - xy.x - xy.y)

  // Reverse wide gamut conversion
  let r = X * 1.656492 - Y * 0.354851 - Z * 0.255038
  let g = -X * 0.707196 + Y * 1.655397 + Z * 0.036152
  let b = X * 0.051713 - Y * 0.121364 + Z * 1.011530

  // Clamp and reverse gamma
  r = Math.max(0, r)
  g = Math.max(0, g)
  b = Math.max(0, b)

  r = r <= 0.0031308 ? 12.92 * r : (1.055 * Math.pow(r, 1 / 2.4)) - 0.055
  g = g <= 0.0031308 ? 12.92 * g : (1.055 * Math.pow(g, 1 / 2.4)) - 0.055
  b = b <= 0.0031308 ? 12.92 * b : (1.055 * Math.pow(b, 1 / 2.4)) - 0.055

  return {
    r: Math.round(Math.min(1, Math.max(0, r)) * 255),
    g: Math.round(Math.min(1, Math.max(0, g)) * 255),
    b: Math.round(Math.min(1, Math.max(0, b)) * 255),
  }
}

/**
 * Convert HSB (h: 0-360, s: 0-100, b: 0-100) to RGB (0-255).
 */
export function hsbToRGB(hsb: HSB): RGB {
  const s = hsb.s / 100
  const v = hsb.b / 100
  const h = hsb.h / 60

  const c = v * s
  const x = c * (1 - Math.abs((h % 2) - 1))
  const m = v - c

  let r = 0, g = 0, b = 0

  if (h >= 0 && h < 1) { r = c; g = x; b = 0 }
  else if (h >= 1 && h < 2) { r = x; g = c; b = 0 }
  else if (h >= 2 && h < 3) { r = 0; g = c; b = x }
  else if (h >= 3 && h < 4) { r = 0; g = x; b = c }
  else if (h >= 4 && h < 5) { r = x; g = 0; b = c }
  else { r = c; g = 0; b = x }

  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255),
  }
}

/**
 * Convert RGB (0-255) to HSB (h: 0-360, s: 0-100, b: 0-100).
 */
export function rgbToHSB(rgb: RGB): HSB {
  const r = rgb.r / 255
  const g = rgb.g / 255
  const b = rgb.b / 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const d = max - min

  let h = 0
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6
    else if (max === g) h = (b - r) / d + 2
    else h = (r - g) / d + 4
  }

  h = Math.round(h * 60)
  if (h < 0) h += 360

  const s = max === 0 ? 0 : Math.round((d / max) * 100)
  const v = Math.round(max * 100)

  return { h, s, b: v }
}

/**
 * Convert HSB to XY (convenience: HSB → RGB → XY).
 */
export function hsbToXY(hsb: HSB): XY {
  return rgbToXY(hsbToRGB(hsb))
}

/**
 * Convert XY to HSB (convenience: XY → RGB → HSB).
 */
export function xyToHSB(xy: XY, brightness: number = 254): HSB {
  return rgbToHSB(xyToRGB(xy, brightness))
}

/**
 * Format RGB as a CSS color string.
 */
export function rgbToCSS(rgb: RGB): string {
  return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`
}
