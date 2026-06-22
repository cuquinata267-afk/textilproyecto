import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { catalogService } from './catalogService'
import { CatalogCard } from './CatalogCard'
import { AnimatedSection } from '@/shared/components/AnimatedSection'

export const CatalogPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL')

  const { data: catalog = [], isLoading, error } = useQuery({
    queryKey: ['catalog'],
    queryFn: catalogService.getCatalog
  })

  // Extract unique active categories from the catalog results
  const categories = Array.from(new Set(catalog.map(g => g.category.name))).sort()

  const filteredCatalog = catalog.filter(garment => {
    const matchesSearch = 
      garment.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      garment.category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      garment.materials.some(m => m.material.name.toLowerCase().includes(searchTerm.toLowerCase()))
    
    const matchesCategory = selectedCategory === 'ALL' || garment.category.name === selectedCategory

    return matchesSearch && matchesCategory
  })

  const handleClearFilters = () => {
    setSearchTerm('')
    setSelectedCategory('ALL')
  }

  const hasActiveFilters = searchTerm !== '' || selectedCategory !== 'ALL'

  return (
    <div className="space-y-8 pb-12">
      <AnimatedSection>
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-brand-darkest tracking-tight">Catálogo TextilFlow</h1>
          <p className="text-brand-dark mt-2 text-lg">Explora prendas, materiales, colores y tallas disponibles.</p>
        </div>
      </AnimatedSection>

      <AnimatedSection delay={0.1}>
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex w-full gap-4 flex-col md:flex-row">
            <div className="relative w-full md:max-w-md">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Buscar por nombre o material..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-brand-blue/50 focus:border-brand-blue transition-all shadow-sm"
              />
            </div>

            <div className="flex items-center space-x-2 w-full md:w-auto bg-white border border-gray-200 rounded-full px-4 py-2 shadow-sm">
              <SlidersHorizontal className="text-brand-dark w-4 h-4 mr-1" />
              <span className="text-sm font-bold text-gray-500 mr-2">Categoría:</span>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-transparent text-brand-darkest font-bold focus:outline-none text-sm appearance-none pr-4 cursor-pointer"
              >
                <option value="ALL">Todas</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
            <div className="text-sm font-medium text-gray-500">
              Mostrando <span className="font-bold text-brand-darkest">{filteredCatalog.length}</span> prendas
            </div>
            {hasActiveFilters && (
              <button
                onClick={handleClearFilters}
                className="text-sm font-medium text-red-500 hover:text-red-600 flex items-center bg-red-50 px-3 py-1.5 rounded-full transition-colors"
              >
                <X className="w-4 h-4 mr-1" />
                Limpiar
              </button>
            )}
          </div>
        </div>
      </AnimatedSection>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <div key={i} className="bg-white rounded-3xl h-96 animate-pulse shadow-sm border border-gray-100" />
          ))}
        </div>
      ) : error ? (
        <AnimatedSection delay={0.2}>
          <div className="p-12 text-center bg-red-50 rounded-[32px] text-red-600 font-medium">
            Error al cargar el catálogo. Por favor, intenta nuevamente más tarde.
          </div>
        </AnimatedSection>
      ) : filteredCatalog.length === 0 ? (
        <AnimatedSection delay={0.2}>
          <div className="p-16 text-center bg-white rounded-[32px] shadow-sm border border-gray-100">
            <div className="w-20 h-20 bg-brand-lightest rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-10 h-10 text-brand-blue" />
            </div>
            <h3 className="text-xl font-bold text-brand-darkest mb-2">Aún no hay prendas públicas en el catálogo</h3>
            <p className="text-brand-dark">Prueba con otros términos o cambia la categoría.</p>
          </div>
        </AnimatedSection>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredCatalog.map((garment, idx) => (
            <AnimatedSection key={garment.id} delay={0.05 * (idx % 10)}>
              <CatalogCard garment={garment} />
            </AnimatedSection>
          ))}
        </div>
      )}
    </div>
  )
}
