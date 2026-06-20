import React from 'react'

const STANDARD_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL']

interface SizeInputListProps {
  sizes: string[]
  onChange: (sizes: string[]) => void
  error?: string
  disabled?: boolean
}

export const SizeInputList: React.FC<SizeInputListProps> = ({
  sizes,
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
        {STANDARD_SIZES.map((sizeName) => {
          const isSelected = sizes.includes(sizeName)
          return (
            <button
              key={sizeName}
              type="button"
              onClick={() => toggleSize(sizeName)}
              disabled={disabled}
              className={`py-2 text-sm font-bold rounded-xl border transition-all ${
                isSelected 
                  ? 'bg-brand-blue border-brand-blue text-white shadow-md' 
                  : 'bg-white border-gray-200 text-gray-600 hover:border-brand-blue hover:text-brand-blue'
              } disabled:opacity-60 disabled:cursor-not-allowed`}
            >
              {sizeName}
            </button>
          )
        })}
      </div>

      {error && <p className="text-sm font-medium text-red-500 mt-1">{error}</p>}
    </div>
  )
}
