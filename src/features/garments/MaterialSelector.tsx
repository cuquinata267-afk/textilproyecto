import React from 'react'
import type { Material } from '../materials/types'

interface GarmentMaterialState {
  material_id: string
  is_default: boolean
}

interface MaterialSelectorProps {
  availableMaterials: Material[]
  selectedMaterials: GarmentMaterialState[]
  onChange: (materials: GarmentMaterialState[]) => void
  error?: string
  disabled?: boolean
}

export const MaterialSelector: React.FC<MaterialSelectorProps> = ({
  availableMaterials,
  selectedMaterials,
  onChange,
  error,
  disabled
}) => {
  const handleToggleMaterial = (materialId: string, isChecked: boolean) => {
    let newSelected = [...selectedMaterials]
    
    if (isChecked) {
      // Add material. If it's the first one, make it default automatically
      const isFirst = newSelected.length === 0
      newSelected.push({ material_id: materialId, is_default: isFirst })
    } else {
      // Remove material
      const removedWasDefault = newSelected.find(m => m.material_id === materialId)?.is_default
      newSelected = newSelected.filter(m => m.material_id !== materialId)
      
      // If we removed the default, assign default to the first remaining (if any)
      if (removedWasDefault && newSelected.length > 0) {
        newSelected[0].is_default = true
      }
    }
    onChange(newSelected)
  }

  const handleSetDefault = (materialId: string) => {
    const newSelected = selectedMaterials.map(m => ({
      ...m,
      is_default: m.material_id === materialId
    }))
    onChange(newSelected)
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <label className="block text-sm font-semibold text-brand-darkest">Materiales de la Prenda *</label>
        <span className="text-xs text-brand-dark">Selecciona al menos uno y marca el Principal</span>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="max-h-60 overflow-y-auto custom-scrollbar p-1">
          {availableMaterials.length === 0 ? (
            <p className="p-4 text-center text-sm text-gray-500">No hay materiales activos disponibles.</p>
          ) : (
            availableMaterials.map((mat) => {
              const selectedItem = selectedMaterials.find(m => m.material_id === mat.id)
              const isSelected = !!selectedItem
              const isDefault = selectedItem?.is_default || false

              return (
                <div 
                  key={mat.id} 
                  className={`flex items-center justify-between p-3 border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors ${isSelected ? 'bg-brand-lightest/30' : ''}`}
                >
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={(e) => handleToggleMaterial(mat.id, e.target.checked)}
                      disabled={disabled}
                      className="w-5 h-5 rounded border-gray-300 text-brand-blue focus:ring-brand-blue cursor-pointer disabled:cursor-not-allowed"
                    />
                    <div>
                      <p className="text-sm font-bold text-brand-darkest">{mat.name}</p>
                      <p className="text-xs text-brand-dark line-clamp-1">{mat.short_description}</p>
                    </div>
                  </div>
                  
                  {isSelected && (
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-medium text-gray-500">Principal</span>
                      <input
                        type="radio"
                        name="default_material"
                        checked={isDefault}
                        onChange={() => handleSetDefault(mat.id)}
                        disabled={disabled}
                        className="w-5 h-5 text-brand-green border-gray-300 focus:ring-brand-green cursor-pointer disabled:cursor-not-allowed"
                      />
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>
      </div>
      
      {error && <p className="text-sm font-medium text-red-500">{error}</p>}
    </div>
  )
}
