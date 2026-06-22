import React from 'react'

export interface GarmentImagePreviewProps {
  imageUrl: string | null
  alt: string
  selectedColor?: string | null
  mode?: 'card' | 'detail' | 'customizer' | 'thumbnail'
  showSelectedColorBackground?: boolean
  children?: React.ReactNode // Para añadir el logo encima en el customizer
}

export const GarmentImagePreview: React.FC<GarmentImagePreviewProps> = ({
  imageUrl,
  alt,
  selectedColor,
  mode = 'card',
  showSelectedColorBackground = false,
  children
}) => {
  // Styles based on mode
  let containerClasses = ''
  let imageClasses = ''

  switch (mode) {
    case 'card':
      containerClasses = 'relative flex h-56 w-full items-center justify-center overflow-hidden rounded-3xl bg-stone-50 p-4 group'
      imageClasses = 'max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-[1.03] z-10'
      break
    case 'detail':
      containerClasses = 'relative flex h-[280px] md:h-[420px] w-full max-w-xl items-center justify-center overflow-hidden rounded-3xl bg-white p-6 shadow-sm mx-auto'
      imageClasses = 'max-h-full max-w-full object-contain z-10'
      break
    case 'customizer':
      containerClasses = 'relative flex h-[360px] w-full items-center justify-center overflow-hidden rounded-3xl bg-stone-50 p-6 shadow-inner border border-gray-200'
      imageClasses = 'max-h-full max-w-full object-contain z-10'
      break
    case 'thumbnail':
      containerClasses = 'relative flex w-full h-full items-center justify-center overflow-hidden rounded-xl bg-gray-50'
      imageClasses = 'max-h-full max-w-full object-contain z-10'
      break
  }

  return (
    <div className={containerClasses}>
      {/* Subtle Background layer if requested */}
      {showSelectedColorBackground && selectedColor && (
        <div 
          className="absolute inset-0 z-0 opacity-15"
          style={{ backgroundColor: selectedColor }}
        />
      )}

      {/* Main Image */}
      {imageUrl ? (
        <img 
          src={imageUrl} 
          alt={alt} 
          className={imageClasses}
        />
      ) : (
        <span className="text-gray-400 font-bold z-10 text-sm">Sin imagen</span>
      )}

      {/* Logo overlay / Children */}
      {children && (
        <div className="absolute inset-0 z-20 pointer-events-none">
          {children}
        </div>
      )}

      {/* Selected Color Badge (Top Right) */}
      {selectedColor && mode !== 'thumbnail' && (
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
  )
}
