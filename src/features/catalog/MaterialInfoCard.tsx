import React from 'react'

interface MaterialInfoCardProps {
  material: {
    id: string
    name: string
    short_description?: string
    long_description?: string
    composition?: string
    care_instructions?: string
    extra_price: number
  }
  isDefault?: boolean
}

export const MaterialInfoCard: React.FC<MaterialInfoCardProps> = ({ material, isDefault }) => {
  return (
    <div className={`p-5 rounded-2xl border ${isDefault ? 'border-brand-blue bg-brand-blue/5' : 'border-gray-200 bg-white'}`}>
      <div className="flex justify-between items-start mb-2">
        <div>
          <h4 className="font-bold text-brand-darkest">{material.name}</h4>
          {isDefault && (
            <span className="inline-block mt-1 px-2 py-0.5 bg-brand-blue text-white text-[10px] font-bold rounded uppercase tracking-wider">
              Material Base
            </span>
          )}
        </div>
        {material.extra_price > 0 && (
          <span className="font-bold text-brand-green bg-green-50 px-2 py-1 rounded-lg text-sm">
            +${material.extra_price.toFixed(2)}
          </span>
        )}
      </div>
      
      {(material.short_description || material.long_description) && (
        <p className="text-sm text-brand-dark mt-3 mb-4 leading-relaxed">
          {material.long_description || material.short_description}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 pt-4 border-t border-gray-200/60">
        {material.composition && (
          <div>
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-1">Composición</span>
            <p className="text-sm font-medium text-brand-darkest">{material.composition}</p>
          </div>
        )}
        {material.care_instructions && (
          <div>
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-1">Cuidados</span>
            <p className="text-sm font-medium text-brand-darkest">{material.care_instructions}</p>
          </div>
        )}
      </div>
    </div>
  )
}
