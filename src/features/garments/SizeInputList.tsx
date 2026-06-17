import React from 'react'
import type { Size } from './../sizes/types'

interface SizeInputListProps {
  sizes: string[]
  availableSizes: Size[]
  onChange: (sizes: string[]) => void
  error?: string
  disabled?: boolean
}

export const SizeInputList: React.FC<SizeInputListProps> = ({
  sizes,
  availableSizes,
  onChange,
  error,
  disabled
}) => {
  const toggleSize = (sizeName: string) => {
    if (sizes.includes(sizeName)) {
      onChange(sizes.filter(s => s !== sizeName))
    } else {
      onChange([...sizes, sizeName])
    }
  }

  return (
    <div className="space-y-3">
      <label className="block text-sm font-semibold text-brand-darkest">Tallas Disponibles *</label>
      
      <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
        {availableSizes.length > 0 ? availableSizes.map((sizeObj) => {
          const isSelected = sizes.includes(sizeObj.name)
          return (
            <button
              key={sizeObj.id}
              type="button"
              onClick={() => toggleSize(sizeObj.name)}
              disabled={disabled}
              className={`py-2 text-sm font-bold rounded-xl border transition-all ${
                isSelected 
                  ? 'bg-brand-blue border-brand-blue text-white shadow-md' 
                  : 'bg-white border-gray-200 text-gray-600 hover:border-brand-blue hover:text-brand-blue'
              } disabled:opacity-60 disabled:cursor-not-allowed`}
            >
              {sizeObj.name}
            </button>
          )
        }) : (
          <p className="text-sm text-gray-500 col-span-full">No hay tallas configuradas en la base de datos.</p>
        )}
      </div>

      {error && <p className="text-sm font-medium text-red-500 mt-1">{error}</p>}
    </div>
  )
}
