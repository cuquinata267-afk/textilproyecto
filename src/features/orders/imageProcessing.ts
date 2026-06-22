/**
 * Utility functions for advanced client-side garment recoloring using Canvas API and HSL.
 * This version uses Structural Luminance mapping to prevent muddy colors.
 */

// Configurable processing constants
export const PROCESSING_CONFIG = {
  BACKGROUND_THRESHOLD: 238, // Threshold for detecting white backgrounds
  MASK_BLUR_RADIUS: 2,       // Feathering radius for the soft mask
  MIN_SHADE_FLOOR: 0.28,     // Minimum allowed lightness to prevent pure black muddying
  DARK_GARMENT_THRESHOLD: 85,// Threshold to consider the original garment as "dark" (0-255 luminance)
  DARK_RECOLOR_STRENGTH: 0.88,   // Recolor dominance for dark garments
  MID_RECOLOR_STRENGTH: 0.78,    // Recolor dominance for medium garments
  BRIGHT_RECOLOR_STRENGTH: 0.70, // Recolor dominance for bright garments
  DETAIL_BLEND_FACTOR: 0.22,     // How much original RGB is blended back for edge/detail support
  SATURATION_FACTOR: 1.05        // Saturation boost for the target color
}

/**
 * Loads an image from a URL into an HTMLImageElement.
 */
export const loadImageToCanvas = (imageUrl: string): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Failed to load image'))
    img.src = imageUrl
  })
}

/**
 * Converts a hex color string to RGB.
 */
export const hexToRgb = (hex: string): { r: number, g: number, b: number } | null => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null
}

/**
 * Converts RGB to HSL.
 * Input RGB [0..255]
 * Output H [0..360], S [0..1], L [0..1]
 */
export const rgbToHsl = (r: number, g: number, b: number): { h: number, s: number, l: number } => {
  r /= 255; g /= 255; b /= 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  let h = 0, s = 0, l = (max + min) / 2

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break
      case g: h = (b - r) / d + 2; break
      case b: h = (r - g) / d + 4; break
    }
    h /= 6
  }
  return { h: h * 360, s, l }
}

/**
 * Converts HSL to RGB.
 * Input H [0..360], S [0..1], L [0..1]
 * Output RGB [0..255]
 */
export const hslToRgb = (h: number, s: number, l: number): { r: number, g: number, b: number } => {
  let r, g, b
  h /= 360
  if (s === 0) {
    r = g = b = l
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1
      if (t > 1) t -= 1
      if (t < 1 / 6) return p + (q - p) * 6 * t
      if (t < 1 / 2) return q
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
      return p
    }
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s
    const p = 2 * l - q
    r = hue2rgb(p, q, h + 1 / 3)
    g = hue2rgb(p, q, h)
    b = hue2rgb(p, q, h - 1 / 3)
  }
  return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) }
}

/**
 * Applies a simple fast Box Blur on a 1D mask array.
 */
const blurMask = (mask: Float32Array, width: number, height: number, radius: number): Float32Array => {
  if (radius <= 0) return mask
  
  const result = new Float32Array(mask.length)
  
  // Horizontal pass
  const temp = new Float32Array(mask.length)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let sum = 0, count = 0
      for (let k = -radius; k <= radius; k++) {
        const px = x + k
        if (px >= 0 && px < width) {
          sum += mask[y * width + px]
          count++
        }
      }
      temp[y * width + x] = sum / count
    }
  }

  // Vertical pass
  for (let x = 0; x < width; x++) {
    for (let y = 0; y < height; y++) {
      let sum = 0, count = 0
      for (let k = -radius; k <= radius; k++) {
        const py = y + k
        if (py >= 0 && py < height) {
          sum += temp[py * width + x]
          count++
        }
      }
      result[y * width + x] = sum / count
    }
  }
  
  return result
}

/**
 * Creates a soft mask (0.0 to 1.0) indicating garment presence.
 */
export const createGarmentMask = (
  data: Uint8ClampedArray, 
  width: number, 
  height: number, 
  hasAlpha: boolean
): Float32Array => {
  const mask = new Float32Array(width * height)
  const len = data.length

  for (let i = 0, p = 0; i < len; i += 4, p++) {
    const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3]

    if (hasAlpha) {
      // Soft alpha
      mask[p] = Math.min(1, Math.max(0, (a - 10) / 245))
    } else {
      // Soft luminance thresholding for near-white backgrounds
      const threshold = PROCESSING_CONFIG.BACKGROUND_THRESHOLD
      const maxVal = Math.max(r, g, b)
      
      if (maxVal > threshold) {
        mask[p] = Math.max(0, 1.0 - ((maxVal - threshold) / (255 - threshold)))
      } else {
        mask[p] = 1.0
      }
    }
  }

  return blurMask(mask, width, height, PROCESSING_CONFIG.MASK_BLUR_RADIUS)
}

/**
 * Calculates the average luminance of the masked garment area
 * to determine if the garment is generally dark, medium, or bright.
 */
const calculateGarmentLuminance = (data: Uint8ClampedArray, mask: Float32Array): number => {
  let totalLuma = 0
  let count = 0
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    if (mask[p] > 0.5) {
      totalLuma += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]
      count++
    }
  }
  return count > 0 ? totalLuma / count : 128
}

/**
 * Structural Recoloring Algorithm.
 * Applies the target hue and saturation while preserving original luminance mapped to a safe floor.
 */
export const recolorGarment = (
  imageData: ImageData, 
  selectedColorHex: string
): ImageData => {
  const data = imageData.data
  const width = imageData.width
  const height = imageData.height
  const len = data.length

  const colorRgb = hexToRgb(selectedColorHex) || { r: 255, g: 255, b: 255 }
  const targetHsl = rgbToHsl(colorRgb.r, colorRgb.g, colorRgb.b)
  
  // Boost target saturation slightly if desired
  const targetSat = Math.min(1.0, targetHsl.s * PROCESSING_CONFIG.SATURATION_FACTOR)

  // Detect if the image has meaningful alpha transparency
  let hasAlpha = false
  for (let i = 3; i < len; i += 4) {
    if (data[i] < 255) {
      hasAlpha = true
      break
    }
  }

  // Generate soft garment mask
  const mask = createGarmentMask(data, width, height, hasAlpha)

  // Calculate average garment luminance to set adaptive strength
  const avgLuminance = calculateGarmentLuminance(data, mask)
  let recolorStrength = PROCESSING_CONFIG.MID_RECOLOR_STRENGTH
  if (avgLuminance < PROCESSING_CONFIG.DARK_GARMENT_THRESHOLD) {
    recolorStrength = PROCESSING_CONFIG.DARK_RECOLOR_STRENGTH
  } else if (avgLuminance > 200) {
    recolorStrength = PROCESSING_CONFIG.BRIGHT_RECOLOR_STRENGTH
  }

  for (let i = 0, p = 0; i < len; i += 4, p++) {
    const m = mask[p]
    if (m === 0) continue // Skip pure background

    const r = data[i], g = data[i + 1], b = data[i + 2]
    
    // 1. Extract Structural Luminance
    const luminance = 0.299 * r + 0.587 * g + 0.114 * b
    const normalizedLuma = luminance / 255.0
    
    // 2. Remap Luminance (prevent pure black muddying)
    const adjustedLuma = Math.min(1.0, Math.max(normalizedLuma, PROCESSING_CONFIG.MIN_SHADE_FLOOR))
    
    // 3. Construct the structural color entirely based on target Hue/Sat + original Luma
    const structuralColor = hslToRgb(targetHsl.h, targetSat, adjustedLuma)

    // 4. Detail Blend
    // We only inject a small fraction (e.g. 22%) of the original color back to preserve 
    // fine high-frequency details or seams that might be lost in pure luminance mapping.
    const detailFactor = PROCESSING_CONFIG.DETAIL_BLEND_FACTOR
    let blendedR = structuralColor.r * (1 - detailFactor) + r * detailFactor
    let blendedG = structuralColor.g * (1 - detailFactor) + g * detailFactor
    let blendedB = structuralColor.b * (1 - detailFactor) + b * detailFactor

    // 5. Apply the soft edge mask
    data[i]     = r * (1 - m) + blendedR * m
    data[i + 1] = g * (1 - m) + blendedG * m
    data[i + 2] = b * (1 - m) + blendedB * m
  }

  return imageData
}

/**
 * Main pipeline function to render a recolored garment and return a data URL.
 */
export const renderRecoloredGarment = async (
  imageUrl: string, 
  hexColor: string
): Promise<string> => {
  const img = await loadImageToCanvas(imageUrl)
  
  const canvas = document.createElement('canvas')
  const MAX_WIDTH = 800
  let width = img.width
  let height = img.height

  if (width > MAX_WIDTH) {
    const ratio = MAX_WIDTH / width
    width = MAX_WIDTH
    height = height * ratio
  }

  canvas.width = width
  canvas.height = height

  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('Failed to get canvas context')

  // Draw original image
  ctx.drawImage(img, 0, 0, width, height)

  // Get image data
  const imageData = ctx.getImageData(0, 0, width, height)

  // Recolor
  const processedData = recolorGarment(imageData, hexColor)

  // Put back
  ctx.putImageData(processedData, 0, 0)

  // Return data URL (png to preserve transparency)
  return canvas.toDataURL('image/png')
}

export const canvasToBlob = (canvas: HTMLCanvasElement): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error('Canvas to Blob failed'))
    }, 'image/png')
  })
}
