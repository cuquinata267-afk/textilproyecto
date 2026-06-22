import { describe, it, expect } from 'vitest'
import { hexToRgb, rgbToHsl, hslToRgb, recolorGarment, PROCESSING_CONFIG } from '../../src/features/orders/imageProcessing'

describe('imageProcessing', () => {
  describe('hexToRgb', () => {
    it('converts valid hex strings to RGB', () => {
      expect(hexToRgb('#000000')).toEqual({ r: 0, g: 0, b: 0 })
      expect(hexToRgb('#FFFFFF')).toEqual({ r: 255, g: 255, b: 255 })
      expect(hexToRgb('#FF0000')).toEqual({ r: 255, g: 0, b: 0 })
      expect(hexToRgb('00FF00')).toEqual({ r: 0, g: 255, b: 0 }) // without #
    })

    it('returns null for invalid hex strings', () => {
      expect(hexToRgb('invalid')).toBeNull()
      expect(hexToRgb('#12')).toBeNull()
    })
  })

  describe('HSL Conversions', () => {
    it('converts RGB to HSL correctly', () => {
      const redHsl = rgbToHsl(255, 0, 0)
      expect(redHsl.h).toBe(0)
      expect(redHsl.s).toBe(1)
      expect(redHsl.l).toBe(0.5)

      const whiteHsl = rgbToHsl(255, 255, 255)
      expect(whiteHsl.h).toBe(0)
      expect(whiteHsl.s).toBe(0)
      expect(whiteHsl.l).toBe(1)
    })

    it('converts HSL to RGB correctly', () => {
      const redRgb = hslToRgb(0, 1, 0.5)
      expect(redRgb.r).toBe(255)
      expect(redRgb.g).toBe(0)
      expect(redRgb.b).toBe(0)
    })
  })

  describe('recolorGarment (Structural Luma)', () => {
    // Helper to create ImageData
    const createImageData = (pixels: number[], width: number = 1): ImageData => {
      const arr = new Uint8ClampedArray(pixels)
      return { data: arr, width, height: pixels.length / (4 * width), colorSpace: 'srgb' } as ImageData
    }

    it('preserves alpha of fully transparent pixels (background)', () => {
      // 1 transparent pixel
      const imgData = createImageData([0, 0, 0, 0])
      const result = recolorGarment(imgData, '#FF0000')
      expect(result.data[0]).toBe(0)
      expect(result.data[3]).toBe(0) // alpha unchanged
    })

    it('ignores pure white background if no alpha channel is actively used', () => {
      // White pixel
      const imgData = createImageData([255, 255, 255, 255])
      const result = recolorGarment(imgData, '#FF0000')
      
      // Because max(255,255,255) > 238 threshold, mask is 0.0
      expect(result.data[0]).toBe(255)
      expect(result.data[1]).toBe(255)
      expect(result.data[2]).toBe(255)
    })

    it('recolors a dark pixel without falling below MIN_SHADE_FLOOR', () => {
      // pure black pixel inside garment (alpha pixel next to it ensures alpha-based mask logic applies)
      const imgData = createImageData([0, 0, 0, 255,  0, 0, 0, 0], 2)
      
      // Target: Pure Red
      const result = recolorGarment(imgData, '#FF0000') 
      
      // Instead of returning pure black (which makes it muddy), it maps to MIN_SHADE_FLOOR
      // So Red channel should be clearly visible (> 50)
      expect(result.data[0]).toBeGreaterThan(50)
      expect(result.data[1]).toBeLessThan(result.data[0]) // Red dominates
    })

    it('makes target color the dominant hue regardless of original color', () => {
      // Original is Green, Target is Red
      const imgData = createImageData([0, 128, 0, 255,  0, 0, 0, 0], 2)
      
      const prevBlur = PROCESSING_CONFIG.MASK_BLUR_RADIUS
      PROCESSING_CONFIG.MASK_BLUR_RADIUS = 0
      
      const result = recolorGarment(imgData, '#FF0000')
      
      PROCESSING_CONFIG.MASK_BLUR_RADIUS = prevBlur
      
      // The original green hue should be eradicated, leaving Red as the dominant channel
      expect(result.data[0]).toBeGreaterThan(result.data[1])
      expect(result.data[0]).toBeGreaterThan(result.data[2])
    })
  })
})
