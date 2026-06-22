import React, { useState, useEffect, useMemo } from 'react'
import { Loader2 } from 'lucide-react'
import { renderRecoloredGarment } from './imageProcessing'
import { GarmentImagePreview } from '@/shared/components/GarmentImagePreview'

interface GarmentColorPreviewProps {
  imageUrl: string | null
  alt: string
  selectedColor: string
  children?: React.ReactNode // Used for logo overlay
}

export const GarmentColorPreview: React.FC<GarmentColorPreviewProps> = ({
  imageUrl,
  alt,
  selectedColor,
  children
}) => {
  const [processedImageUrl, setProcessedImageUrl] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState(false)
  const [viewMode, setViewMode] = useState<'original' | 'processed'>('processed')

  // Debounce color/image changes to avoid blocking the main thread too often
  useEffect(() => {
    if (!imageUrl || !selectedColor) {
      setProcessedImageUrl(null)
      setError(false)
      return
    }

    const timer = setTimeout(async () => {
      setIsProcessing(true)
      setError(false)
      try {
        const resultUrl = await renderRecoloredGarment(imageUrl, selectedColor)
        setProcessedImageUrl(resultUrl)
      } catch (err) {
        console.warn('No se pudo procesar la imagen por restricciones CORS o error de canvas.', err)
        setError(true)
        setProcessedImageUrl(null)
      } finally {
        setIsProcessing(false)
      }
    }, 200)

    return () => clearTimeout(timer)
  }, [imageUrl, selectedColor])

  // Determine what image to show
  const showOriginal = viewMode === 'original' || error || !processedImageUrl
  const displayUrl = showOriginal ? imageUrl : processedImageUrl

  return (
    <div className="w-full flex flex-col items-center">
      {/* Toggle Controls */}
      {imageUrl && !error && processedImageUrl && (
        <div className="flex bg-gray-100 rounded-xl p-1 mb-4 shadow-sm">
          <button
            type="button"
            onClick={() => setViewMode('original')}
            className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-colors ${viewMode === 'original' ? 'bg-white text-brand-darkest shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Original
          </button>
          <button
            type="button"
            onClick={() => setViewMode('processed')}
            className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-colors flex items-center ${viewMode === 'processed' ? 'bg-brand-blue text-white shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          >
            {isProcessing ? <Loader2 className="w-3 h-3 mr-1.5 animate-spin" /> : null}
            Color aplicado
          </button>
        </div>
      )}

      {/* Main Preview Area */}
      <div className="relative flex h-[380px] w-full items-center justify-center overflow-hidden rounded-3xl bg-stone-50 p-6 shadow-sm border border-gray-200">
        
        {displayUrl ? (
          <img 
            src={displayUrl} 
            alt={alt} 
            className={`max-h-full max-w-full object-contain z-10 transition-opacity duration-300 ${isProcessing && viewMode === 'processed' ? 'opacity-50' : 'opacity-100'}`}
          />
        ) : (
          <span className="text-gray-400 font-bold z-10 text-sm">Sin imagen</span>
        )}

        {/* Children (Logo) */}
        {children && (
          <div className="absolute inset-0 z-20 pointer-events-none">
            {children}
          </div>
        )}

        {/* Fallback Selected Color Badge (if original image is shown but color is selected) */}
        {selectedColor && showOriginal && (
          <div className="absolute top-4 right-4 z-30 bg-white/90 backdrop-blur-sm shadow-sm rounded-full py-1.5 px-3 flex items-center gap-2 border border-gray-100">
            <div 
              className="w-4 h-4 rounded-full border border-gray-200 shadow-inner"
              style={{ backgroundColor: selectedColor }}
            />
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-gray-500 uppercase leading-none">Color</span>
              <span className="text-xs font-bold text-brand-darkest leading-none mt-0.5">{selectedColor}</span>
            </div>
          </div>
        )}
      </div>

      {/* Disclaimer Note */}
      {viewMode === 'processed' && !error && processedImageUrl && (
        <p className="text-[10px] text-gray-400 mt-3 text-center max-w-xs font-medium uppercase tracking-wider">
          Vista previa referencial. El color final puede variar según material y producción.
        </p>
      )}

      {/* Error Note */}
      {error && selectedColor && (
        <p className="text-xs text-orange-500 mt-3 text-center font-medium bg-orange-50 px-3 py-1.5 rounded-lg border border-orange-100">
          No se pudo aplicar el color en la vista previa, pero tu selección ha sido guardada.
        </p>
      )}
    </div>
  )
}
