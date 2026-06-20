import React from 'react'

interface ColorSwatchesProps {
  colors: string[]
}

export const ColorSwatches: React.FC<ColorSwatchesProps> = ({ colors }) => {
  if (!colors || colors.length === 0) return null

  return (
    <div>
      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Colores base</p>
      <div className="flex flex-wrap gap-1.5">
        {colors.map((color, index) => (
          <div 
            key={`${color}-${index}`}
            className="w-5 h-5 rounded-full border border-gray-200 shadow-sm transition-transform hover:scale-110"
            style={{ backgroundColor: color }}
            title={color}
          />
        ))}
      </div>
    </div>
  )
}
