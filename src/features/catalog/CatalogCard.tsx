import React from 'react'
import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import type { CatalogGarment } from './types'
import { ColorSwatches } from './ColorSwatches'
import { SizeBadges } from './SizeBadges'

interface CatalogCardProps {
  garment: CatalogGarment
}

export const CatalogCard: React.FC<CatalogCardProps> = ({ garment }) => {
  return (
    <div className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 group border border-gray-100 flex flex-col">
      <div className="relative aspect-[4/5] bg-gray-50 overflow-hidden flex-shrink-0">
        {garment.base_image_url ? (
          <img 
            src={garment.base_image_url} 
            alt={garment.name} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 bg-brand-lightest">
            <span className="text-sm font-bold">Sin Imagen</span>
          </div>
        )}
        
        <button className="absolute top-4 right-4 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-white transition-colors shadow-sm">
          <Heart className="w-5 h-5" />
        </button>
        
        <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-[10px] font-black tracking-wider uppercase text-brand-darkest shadow-sm">
          {garment.category.name}
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <h3 className="text-lg font-extrabold text-brand-darkest leading-tight mb-1 line-clamp-1">
          {garment.name}
        </h3>
        <p className="text-sm text-brand-dark font-medium mb-4">
          Desde ${garment.default_price.toFixed(2)}
        </p>

        <div className="mt-auto space-y-4">
          <div className="flex items-start justify-between">
            <ColorSwatches colors={garment.available_colors} />
            <div className="text-right">
              <SizeBadges sizes={garment.available_sizes} />
            </div>
          </div>
          
          <Link
            to={`/catalog/${garment.id}`}
            className="block w-full text-center py-2.5 rounded-xl bg-brand-lightest text-brand-darkest font-bold text-sm border border-gray-200 hover:bg-brand-darkest hover:text-white transition-colors"
          >
            Ver detalle
          </Link>
        </div>
      </div>
    </div>
  )
}
