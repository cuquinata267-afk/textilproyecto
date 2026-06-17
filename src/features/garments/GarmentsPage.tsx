import React, { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Search, Edit2 } from 'lucide-react'
import { garmentsService } from './garmentsService'
import { categoriesService } from '../categories/categoriesService'
import { materialsService } from '../materials/materialsService'
import { sizesService } from '../sizes/sizesService'
import { GarmentForm } from './GarmentForm'
import type { Garment, GarmentMaterial } from './types'
import type { GarmentFormData } from './garmentSchemas'

export const GarmentsPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingGarment, setEditingGarment] = useState<Garment | null>(null)
  const [editingMaterials, setEditingMaterials] = useState<GarmentMaterial[]>([])
  const [formError, setFormError] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  
  const queryClient = useQueryClient()

  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isModalOpen])

  const { data: garments = [], isLoading: loadingGarments } = useQuery({
    queryKey: ['garments'],
    queryFn: garmentsService.getGarments
  })

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: categoriesService.getCategories
  })

  const { data: materials = [] } = useQuery({
    queryKey: ['materials'],
    queryFn: materialsService.getMaterials
  })

  const { data: sizes = [] } = useQuery({
    queryKey: ['sizes'],
    queryFn: sizesService.getSizes
  })

  const createMutation = useMutation({
    mutationFn: garmentsService.createGarment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['garments'] })
      handleCloseModal()
    },
    onError: (error: any) => {
      console.error("Create garment failed:", error)
      setFormError(error instanceof Error ? error.message : "Error al crear la prenda.")
    }
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string, data: Omit<GarmentFormData, 'id'> }) => 
      garmentsService.updateGarment(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['garments'] })
      handleCloseModal()
    },
    onError: (error: any) => {
      console.error("Update garment failed:", error)
      setFormError(error instanceof Error ? error.message : "No se pudo actualizar la prenda.")
    }
  })

  const handleOpenCreate = () => {
    setEditingGarment(null)
    setEditingMaterials([])
    setIsModalOpen(true)
    setFormError(null)
  }

  const handleOpenEdit = async (garment: Garment) => {
    setEditingGarment(garment)
    setFormError(null)
    try {
      const mats = await garmentsService.getGarmentMaterials(garment.id)
      setEditingMaterials(mats)
      setIsModalOpen(true)
    } catch (err) {
      console.error("Failed to load garment materials", err)
    }
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingGarment(null)
    setEditingMaterials([])
    setFormError(null)
  }

  const handleSubmit = async (data: GarmentFormData) => {
    setFormError(null)
    try {
      // 1. Upload image if present
      let finalImageUrl = data.base_image_url
      if (data.image_file) {
        setIsUploading(true)
        finalImageUrl = await garmentsService.uploadImage(data.image_file)
        setIsUploading(false)
      }

      // Update data payload
      const payload = {
        ...data,
        base_image_url: finalImageUrl
      }

      if (editingGarment) {
        if (!editingGarment.id) {
          setFormError("No se encontró el ID de la prenda.")
          return
        }
        await updateMutation.mutateAsync({ id: editingGarment.id, data: payload })
      } else {
        await createMutation.mutateAsync(payload)
      }
    } catch (err: any) {
      setIsUploading(false)
      setFormError(err.message || 'Error durante el guardado.')
    }
  }

  const isLoading = loadingGarments
  const isSubmitting = isUploading || createMutation.isPending || updateMutation.isPending

  const filteredGarments = garments.filter(g => {
    const term = searchTerm.toLowerCase()
    const catName = categories.find(c => c.id === g.category_id)?.name.toLowerCase() || ''
    return g.name.toLowerCase().includes(term) || catName.includes(term)
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-brand-darkest">Prendas Base</h1>
          <p className="text-sm text-brand-dark mt-1">Gestiona el catálogo de prendas y asigna sus materiales</p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="flex items-center px-4 py-2 bg-brand-blue text-white rounded-xl shadow-md hover:bg-brand-blue/90 transition-colors font-semibold"
        >
          <Plus className="w-5 h-5 mr-2" />
          Nueva Prenda
        </button>
      </div>

      <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar por prenda o categoría..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-blue/50 focus:border-brand-blue transition-all"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="p-8 text-center text-brand-dark font-medium animate-pulse">Cargando prendas...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-brand-lightest/50 text-brand-dark text-xs uppercase tracking-wider">
                  <th className="p-4 font-bold">Prenda</th>
                  <th className="p-4 font-bold">Categoría</th>
                  <th className="p-4 font-bold">Precio Default</th>
                  <th className="p-4 font-bold">Tallas</th>
                  <th className="p-4 font-bold">Estado</th>
                  <th className="p-4 font-bold text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredGarments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-gray-500">
                      No se encontraron prendas.
                    </td>
                  </tr>
                ) : (
                  filteredGarments.map((garment) => {
                    const catName = categories.find(c => c.id === garment.category_id)?.name || '-'
                    return (
                      <tr key={garment.id} className="hover:bg-brand-lightest/30 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center space-x-3">
                            {garment.base_image_url ? (
                              <img src={garment.base_image_url} alt={garment.name} className="w-10 h-10 object-cover rounded-lg border border-gray-200 bg-gray-50" />
                            ) : (
                              <div className="w-10 h-10 bg-gray-100 rounded-lg border border-gray-200 flex items-center justify-center text-gray-400 text-xs">Sin Img</div>
                            )}
                            <div className="font-semibold text-brand-darkest">{garment.name}</div>
                          </div>
                        </td>
                        <td className="p-4 text-brand-dark text-sm">{catName}</td>
                        <td className="p-4 font-medium text-brand-darkest">
                          ${garment.default_price.toFixed(2)}
                        </td>
                        <td className="p-4">
                          <div className="flex gap-1 flex-wrap max-w-[150px]">
                            {garment.available_sizes.slice(0, 3).map(s => (
                              <span key={s} className="px-1.5 py-0.5 bg-gray-100 text-xs rounded font-medium text-gray-600">{s}</span>
                            ))}
                            {garment.available_sizes.length > 3 && <span className="px-1.5 py-0.5 bg-gray-100 text-xs rounded font-medium text-gray-600">+{garment.available_sizes.length - 3}</span>}
                          </div>
                        </td>
                        <td className="p-4">
                          <span className={`inline-flex px-2 py-1 text-xs font-bold rounded-full ${
                            garment.is_active 
                              ? 'bg-green-100 text-green-700' 
                              : 'bg-red-100 text-red-700'
                          }`}>
                            {garment.is_active ? 'Activo' : 'Inactivo'}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() => handleOpenEdit(garment)}
                            className="p-2 text-brand-blue hover:bg-brand-blue/10 rounded-lg transition-colors"
                            title="Editar"
                          >
                            <Edit2 className="w-5 h-5" />
                          </button>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-darkest/40 backdrop-blur-sm">
          <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-5 border-b border-gray-100 shrink-0">
              <h3 className="text-xl font-bold text-brand-darkest">
                {editingGarment ? 'Editar Prenda' : 'Nueva Prenda'}
              </h3>
            </div>
            <div className="p-6 overflow-y-auto custom-scrollbar">
              {formError && (
                <div className="mb-4 p-4 bg-red-50 text-red-700 border border-red-200 rounded-2xl text-sm font-medium shadow-sm">
                  {formError}
                </div>
              )}
              <GarmentForm
                initialData={editingGarment}
                initialMaterials={editingMaterials}
                categories={categories}
                materials={materials}
                sizes={sizes}
                onSubmit={handleSubmit}
                onCancel={handleCloseModal}
                isSubmitting={isSubmitting}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
