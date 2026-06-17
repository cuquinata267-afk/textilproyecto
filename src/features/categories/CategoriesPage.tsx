import React, { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Search, Edit2 } from 'lucide-react'
import { categoriesService } from './categoriesService'
import { CategoryForm } from './CategoryForm'
import type { Category } from './types'
import type { CategoryFormData } from './categorySchemas'

export const CategoriesPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  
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

  const { data: categories = [], isLoading, error } = useQuery({
    queryKey: ['categories'],
    queryFn: categoriesService.getCategories
  })

  const createMutation = useMutation({
    mutationFn: categoriesService.createCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] })
      handleCloseModal()
    },
    onError: (error: any) => {
      console.error("Create category failed:", error)
      setFormError(error instanceof Error ? error.message : "Error al crear la categoría.")
    }
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string, data: Omit<CategoryFormData, 'id'> }) => 
      categoriesService.updateCategory(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] })
      handleCloseModal()
    },
    onError: (error: any) => {
      console.error("Update category failed:", error)
      setFormError(error instanceof Error ? error.message : "No se pudo actualizar la categoría.")
    }
  })

  const handleOpenCreate = () => {
    setEditingCategory(null)
    setIsModalOpen(true)
    setFormError(null)
  }

  const handleOpenEdit = (category: Category) => {
    setEditingCategory(category)
    setIsModalOpen(true)
    setFormError(null)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingCategory(null)
    setFormError(null)
  }

  const handleSubmit = async (data: CategoryFormData) => {
    setFormError(null)
    try {
      if (editingCategory) {
        if (!editingCategory.id) {
          setFormError("No se encontró el ID de la categoría.")
          return
        }
        await updateMutation.mutateAsync({ id: editingCategory.id, data })
      } else {
        await createMutation.mutateAsync(data)
      }
    } catch (err) {
      // Error is handled in mutation onError
    }
  }

  const filteredCategories = categories.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-brand-darkest">Categorías</h1>
          <p className="text-sm text-brand-dark mt-1">Gestiona las categorías de prendas del catálogo</p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="flex items-center px-4 py-2 bg-brand-blue text-white rounded-xl shadow-md hover:bg-brand-blue/90 transition-colors font-semibold"
        >
          <Plus className="w-5 h-5 mr-2" />
          Nueva Categoría
        </button>
      </div>

      <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar categoría..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-blue/50 focus:border-brand-blue transition-all"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="p-8 text-center text-brand-dark font-medium animate-pulse">Cargando categorías...</div>
        ) : error ? (
          <div className="p-8 text-center text-red-500">Error al cargar categorías</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-brand-lightest/50 text-brand-dark text-xs uppercase tracking-wider">
                  <th className="p-4 font-bold">Nombre</th>
                  <th className="p-4 font-bold">Descripción</th>
                  <th className="p-4 font-bold">Estado</th>
                  <th className="p-4 font-bold text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredCategories.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-gray-500">
                      No se encontraron categorías.
                    </td>
                  </tr>
                ) : (
                  filteredCategories.map((category) => (
                    <tr key={category.id} className="hover:bg-brand-lightest/30 transition-colors">
                      <td className="p-4 font-semibold text-brand-darkest">{category.name}</td>
                      <td className="p-4 text-brand-dark text-sm max-w-md truncate">
                        {category.description || '-'}
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex px-2 py-1 text-xs font-bold rounded-full ${
                          category.is_active 
                            ? 'bg-green-100 text-green-700' 
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {category.is_active ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => handleOpenEdit(category)}
                          className="p-2 text-brand-blue hover:bg-brand-blue/10 rounded-lg transition-colors"
                          title="Editar"
                        >
                          <Edit2 className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-darkest/40 backdrop-blur-sm">
          <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-5 border-b border-gray-100 shrink-0">
              <h3 className="text-xl font-bold text-brand-darkest">
                {editingCategory ? 'Editar Categoría' : 'Nueva Categoría'}
              </h3>
            </div>
            <div className="p-6 overflow-y-auto custom-scrollbar">
              {formError && (
                <div className="mb-4 p-4 bg-red-50 text-red-700 border border-red-200 rounded-2xl text-sm font-medium shadow-sm">
                  {formError}
                </div>
              )}
              <CategoryForm
                initialData={editingCategory}
                onSubmit={handleSubmit}
                onCancel={handleCloseModal}
                isSubmitting={createMutation.isPending || updateMutation.isPending}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
