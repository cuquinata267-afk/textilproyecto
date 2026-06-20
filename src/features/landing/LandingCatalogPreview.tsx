import React from 'react'
import { Link } from 'react-router-dom'
import { Heart, ArrowRight } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { catalogService } from '@/features/catalog/catalogService'

export const LandingCatalogPreview: React.FC = () => {
  const { data: catalog = [], isLoading } = useQuery({
    queryKey: ['landing-catalog'],
    queryFn: catalogService.getCatalog
  })

  // Take only the first 4 items for the preview
  const previewItems = catalog.slice(0, 4)

  return (
    <div className="bg-brand-lightest/50 py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-brand-darkest mb-3">
              Descubre las bases
            </h2>
            <p className="text-brand-dark">Explora una muestra de nuestras prendas personalizables.</p>
          </div>
          <Link 
            to="/catalog"
            className="hidden sm:flex items-center text-brand-blue font-bold hover:text-brand-blue/80 transition-colors"
          >
            Ver todo el catálogo
            <ArrowRight className="w-5 h-5 ml-1" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="bg-white rounded-[32px] h-80 animate-pulse border border-gray-100" />
            ))}
          </div>
        ) : previewItems.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-3xl">
            <p className="text-gray-500">Aún no hay prendas públicas en el catálogo.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {previewItems.map((item) => (
              <div key={item.id} className="bg-white rounded-[32px] overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 group border border-gray-100/50 flex flex-col">
                <div className="relative aspect-[4/5] overflow-hidden bg-gray-50">
                  {item.base_image_url ? (
                    <img 
                      src={item.base_image_url} 
                      alt={item.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 bg-brand-lightest">
                      <span className="text-xs font-bold">Sin Imagen</span>
                    </div>
                  )}
                  <button className="absolute top-4 right-4 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-white transition-colors shadow-sm">
                    <Heart className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <div className="text-xs font-bold tracking-wider text-gray-500 uppercase mb-2">
                    {item.category.name}
                  </div>
                  <h3 className="text-lg font-extrabold text-brand-darkest mb-1 line-clamp-1">
                    {item.name}
                  </h3>
                  <p className="text-brand-dark font-medium mt-auto">
                    Desde ${item.default_price.toFixed(2)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-10 text-center sm:hidden">
          <Link 
            to="/catalog"
            className="inline-flex items-center text-brand-blue font-bold hover:text-brand-blue/80 transition-colors bg-white px-6 py-3 rounded-full shadow-sm"
          >
            Ver todo el catálogo
            <ArrowRight className="w-5 h-5 ml-2" />
          </Link>
        </div>
      </div>
    </div>
  )
}
