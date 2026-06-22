import React from 'react'

interface OrderColorSelectorProps {
  colors: string[]
  value: string | null
  onChange: (color: string) => void
  allowCustom?: boolean
  label?: string
  error?: string | null
}

export const OrderColorSelector: React.FC<OrderColorSelectorProps> = ({
  colors,
  value,
  onChange,
  allowCustom = true,
  label = 'Color',
  error
}) => {
  return (
    <div>
      <label className="block text-sm font-bold text-gray-700 mb-2">{label}</label>
      <div className="flex flex-wrap items-center gap-3">
        {colors.map((color) => {
          const isSelected = value === color
          return (
            <button
              key={color}
              type="button"
              onClick={() => onChange(color)}
              aria-label={`Seleccionar color ${color}`}
              className={`w-10 h-10 rounded-full border-2 transition-all shadow-sm ${
                isSelected 
                  ? 'border-brand-blue scale-110 ring-2 ring-brand-blue/30 ring-offset-2' 
                  : 'border-gray-200 hover:scale-105'
              }`}
              style={{ backgroundColor: color }}
              title={color}
            />
          )
        })}

        {/* Fallback Custom Color Input if allowed or if there are no colors at all */}
        {(allowCustom || colors.length === 0) && (
          <div className="flex items-center gap-2">
            {colors.length > 0 && <span className="text-gray-300 mx-2">|</span>}
            <div className="relative group">
              <input
                type="color"
                value={value || '#000000'}
                onChange={(e) => onChange(e.target.value)}
                aria-label="Seleccionar color personalizado"
                className={`w-10 h-10 rounded-full cursor-pointer overflow-hidden border-2 transition-all shadow-sm ${
                  !colors.includes(value || '') && value
                    ? 'border-brand-blue scale-110 ring-2 ring-brand-blue/30 ring-offset-2'
                    : 'border-gray-200 hover:scale-105'
                }`}
                // The input itself is styled mostly by browser, so we hide it and use a label or rely on standard input
                style={{
                  padding: 0,
                  WebkitAppearance: 'none',
                  border: 'none',
                  borderRadius: '50%'
                }}
                title="Color personalizado"
              />
              <div 
                className="absolute inset-0 pointer-events-none rounded-full border-2 border-black/10" 
              />
            </div>
            {colors.length === 0 && (
              <span className="text-sm text-gray-500 italic">Personalizado</span>
            )}
          </div>
        )}
      </div>
      
      {/* Visual Feedback text */}
      <div className="mt-2 min-h-[20px]">
        {error ? (
          <p className="text-xs font-bold text-red-500">{error}</p>
        ) : value ? (
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
            Seleccionado: <span className="font-bold text-brand-darkest">{value}</span>
          </p>
        ) : null}
      </div>
    </div>
  )
}
