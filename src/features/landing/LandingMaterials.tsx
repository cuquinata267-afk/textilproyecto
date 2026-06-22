import React from 'react'
import { Layers, Droplets, Scissors, ShieldCheck } from 'lucide-react'
import { AnimatedSection } from '@/shared/components/AnimatedSection'

export const LandingMaterials: React.FC = () => {
  const features = [
    {
      icon: Layers,
      title: 'Variedad de Textiles',
      description: 'Cada prenda puede tener distintos materiales con descripción detallada y composición.',
      color: 'text-blue-500',
      bg: 'bg-blue-50'
    },
    {
      icon: Scissors,
      title: 'Composición Exacta',
      description: 'Conoce los porcentajes de algodón, poliéster u otras fibras antes de ordenar.',
      color: 'text-purple-500',
      bg: 'bg-purple-50'
    },
    {
      icon: Droplets,
      title: 'Cuidados Específicos',
      description: 'Te brindamos instrucciones de lavado precisas para extender la vida útil del producto.',
      color: 'text-cyan-500',
      bg: 'bg-cyan-50'
    },
    {
      icon: ShieldCheck,
      title: 'Precios Claros',
      description: 'Si un material premium tiene costo extra, se reflejará claramente en tu configuración.',
      color: 'text-green-500',
      bg: 'bg-green-50'
    }
  ]

  return (
    <div className="bg-white py-24" id="materiales">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <AnimatedSection>
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-extrabold text-brand-darkest mb-4">
              Materiales y Personalización
            </h2>
            <p className="text-brand-dark text-lg">
              Cada prenda puede tener distintos materiales con descripción, composición, cuidados y precio extra. Selecciona lo que mejor se adapte a tu marca.
            </p>
          </div>
        </AnimatedSection>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, idx) => (
            <AnimatedSection key={idx} delay={0.1 * (idx + 1)}>
              <div className="bg-white border border-gray-100 p-8 rounded-[32px] hover:shadow-xl transition-all duration-300 group h-full flex flex-col">
                <div className={`w-14 h-14 rounded-2xl ${feature.bg} ${feature.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                  <feature.icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-brand-darkest mb-3">{feature.title}</h3>
                <p className="text-brand-dark leading-relaxed flex-1">
                  {feature.description}
                </p>
              </div>
            </AnimatedSection>
          ))}
        </div>
      </div>
    </div>
  )
}
