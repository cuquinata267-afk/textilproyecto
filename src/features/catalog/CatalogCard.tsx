import React from 'react'
import type { CatalogGarment } from './types'

interface CatalogCardProps {
  garment: CatalogGarment
}

export const CatalogCard: React.FC<CatalogCardProps> = ({ garment }) => {
  const defaultMaterial = garment.materials.find(m => m.is_default)?.material 
    || garment.materials[0]?.material

  return (
    <div className="bg-white rounded-[32px] overflow-hidden shadow-sm border border-gray-100 flex flex-col hover:shadow-lg transition-shadow duration-300">
      {/* Base Image */}
      <div className="aspect-[4/3] bg-gray-50 relative overflow-hidden flex-shrink-0">
        {garment.base_image_url ? (
          <img 
            src={garment.base_image_url} 
            alt={garment.name} 
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 bg-brand-lightest/50">
            <span className="text-sm font-medium">Sin Imagen</span>
          </div>
        )}
        <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-brand-darkest shadow-sm">
          {garment.category.name}
        </div>
      </div>

      <div className="p-6 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-xl font-extrabold text-brand-darkest leading-tight">
            {garment.name}
          </h3>
          <span className="text-lg font-black text-brand-blue">
            ${garment.default_price.toFixed(2)}
          </span>
        </div>
        
        {garment.description && (
          <p className="text-sm text-brand-dark mb-4 line-clamp-2">
            {garment.description}
          </p>
        )}

        <div className="mt-auto space-y-4">
          {/* Colors */}
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Colores</p>
            <div className="flex flex-wrap gap-1.5">
              {garment.available_colors.map(color => (
                <div 
                  key={color} 
                  className="w-6 h-6 rounded-full border border-gray-200 shadow-sm"
                  style={{ backgroundColor: color }}
                  title={color}
                />
              ))}
            </div>
          </div>

          {/* Sizes */}
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Tallas</p>
            <div className="flex flex-wrap gap-1.5">
              {garment.available_sizes.map(size => (
                <span 
                  key={size} 
                  className="px-2.5 py-1 bg-brand-lightest text-brand-darkest text-xs font-bold rounded-lg border border-gray-100"
                >
                  {size}
                </span>
              ))}
            </div>
          </div>

          {/* Materials summary */}
          <div className="pt-4 border-t border-gray-100">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Material Principal</p>
            {defaultMaterial ? (
              <div>
                <p className="text-sm font-bold text-brand-darkest">{defaultMaterial.name}</p>
                <p className="text-xs text-brand-dark line-clamp-1">{defaultMaterial.short_description}</p>
                {defaultMaterial.extra_price > 0 && (
                  <p className="text-xs font-medium text-brand-green mt-1">
                    +${defaultMaterial.extra_price.toFixed(2)} extra
                  </p>
                )}
              </div>
            ) : (
              <p className="text-xs text-gray-400">Sin material asignado</p>
            )}
            
            {garment.materials.length > 1 && (
              <p className="text-xs text-brand-blue font-medium mt-2">
                + {garment.materials.length - 1} opciones de material
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
