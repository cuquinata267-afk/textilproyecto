import React from 'react'

interface SizeBadgesProps {
  sizes: string[]
}

export const SizeBadges: React.FC<SizeBadgesProps> = ({ sizes }) => {
  if (!sizes || sizes.length === 0) return null

  return (
    <div>
      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Tallas</p>
      <div className="flex flex-wrap gap-1">
        {sizes.map((size, index) => (
          <span 
            key={`${size}-${index}`} 
            className="px-2 py-0.5 bg-gray-50 text-gray-600 text-[10px] font-bold rounded-md border border-gray-100"
          >
            {size}
          </span>
        ))}
      </div>
    </div>
  )
}
