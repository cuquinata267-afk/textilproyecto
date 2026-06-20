import React, { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, ShoppingBag, Heart } from 'lucide-react'
import { catalogService } from './catalogService'
import { ColorSwatches } from './ColorSwatches'
import { SizeBadges } from './SizeBadges'
import { MaterialInfoCard } from './MaterialInfoCard'

export const CatalogDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const [showOrderModal, setShowOrderModal] = useState(false)

  const { data: garment, isLoading, error } = useQuery({
    queryKey: ['catalog', id],
    queryFn: () => catalogService.getGarmentById(id!),
    enabled: !!id
  })

  if (isLoading) {
    return (
      <div className="animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-32 mb-8"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="h-[600px] bg-gray-200 rounded-[32px]"></div>
          <div className="space-y-6">
            <div className="h-10 bg-gray-200 rounded w-3/4"></div>
            <div className="h-6 bg-gray-200 rounded w-1/4"></div>
            <div className="h-24 bg-gray-200 rounded w-full"></div>
            <div className="h-40 bg-gray-200 rounded w-full"></div>
          </div>
        </div>
      </div>
    )
  }

  if (error || !garment) {
    return (
      <div className="text-center py-24 bg-white rounded-[32px] shadow-sm">
        <h2 className="text-2xl font-bold text-brand-darkest mb-4">Prenda no encontrada</h2>
        <p className="text-brand-dark mb-8">La prenda que buscas no existe o ya no está disponible.</p>
        <Link to="/catalog" className="inline-flex items-center text-brand-blue font-bold hover:underline">
          <ArrowLeft className="w-5 h-5 mr-2" />
          Volver al catálogo
        </Link>
      </div>
    )
  }

  return (
    <div className="pb-24">
      <Link to="/catalog" className="inline-flex items-center text-gray-500 hover:text-brand-darkest transition-colors mb-8 font-medium">
        <ArrowLeft className="w-5 h-5 mr-2" />
        Volver al catálogo
      </Link>

      <div className="bg-white rounded-[32px] overflow-hidden shadow-sm border border-gray-100 flex flex-col md:flex-row">
        {/* Left: Image */}
        <div className="w-full md:w-1/2 bg-gray-50 relative min-h-[400px]">
          {garment.base_image_url ? (
            <img 
              src={garment.base_image_url} 
              alt={garment.name} 
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-gray-400 bg-brand-lightest">
              <span className="text-lg font-bold">Sin Imagen</span>
            </div>
          )}
          <button className="absolute top-6 right-6 w-12 h-12 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-white transition-colors shadow-sm z-10">
            <Heart className="w-6 h-6" />
          </button>
        </div>

        {/* Right: Details */}
        <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col">
          <div className="mb-2">
            <span className="inline-block px-3 py-1 bg-gray-100 text-brand-darkest text-xs font-bold rounded-full uppercase tracking-wider">
              {garment.category.name}
            </span>
          </div>
          
          <h1 className="text-3xl md:text-4xl font-extrabold text-brand-darkest mb-4 leading-tight">
            {garment.name}
          </h1>
          
          <p className="text-2xl font-black text-brand-blue mb-8">
            ${garment.default_price.toFixed(2)}
          </p>

          {garment.description && (
            <div className="mb-8">
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Descripción</h3>
              <p className="text-brand-dark leading-relaxed">
                {garment.description}
              </p>
            </div>
          )}

          <div className="flex gap-12 mb-10">
            <div>
              <ColorSwatches colors={garment.available_colors} />
            </div>
            <div>
              <SizeBadges sizes={garment.available_sizes} />
            </div>
          </div>

          <div className="mb-10">
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">Materiales Disponibles</h3>
            <div className="space-y-4">
              {garment.materials.map((m) => (
                <MaterialInfoCard 
                  key={m.material.id} 
                  material={m.material} 
                  isDefault={m.is_default} 
                />
              ))}
            </div>
          </div>

          <div className="mt-auto pt-8 border-t border-gray-100">
            <button
              onClick={() => setShowOrderModal(true)}
              className="w-full py-4 rounded-2xl bg-brand-darkest text-white font-bold text-lg hover:bg-black transition-all shadow-md flex items-center justify-center group"
            >
              <ShoppingBag className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
              Hacer pedido
            </button>
          </div>
        </div>
      </div>

      {showOrderModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl relative animate-in fade-in zoom-in duration-200">
            <h3 className="text-2xl font-bold text-brand-darkest mb-4">¡Próximamente!</h3>
            <p className="text-brand-dark mb-8 leading-relaxed">
              El módulo de pedidos estará disponible en la siguiente fase de TextilFlow. Podrás configurar tu pedido completo y enviarlo a producción directamente desde aquí.
            </p>
            <button
              onClick={() => setShowOrderModal(false)}
              className="w-full py-3 bg-brand-lightest text-brand-darkest font-bold rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
