import React from 'react'
import { Palette, Scissors, PackageCheck } from 'lucide-react'
import { AnimatedSection } from '@/shared/components/AnimatedSection'

export const LandingHowItWorks: React.FC = () => {
  const steps = [
    {
      icon: <Palette className="w-8 h-8 text-brand-blue" />,
      title: 'Elige tu base',
      description: 'Explora nuestro catálogo visual y selecciona la prenda perfecta junto con el material principal.',
      color: 'bg-blue-50'
    },
    {
      icon: <Scissors className="w-8 h-8 text-purple-600" />,
      title: 'Personaliza',
      description: 'Define colores, tallas y adjunta diseños adicionales que darán vida a tu idea textil.',
      color: 'bg-purple-50'
    },
    {
      icon: <PackageCheck className="w-8 h-8 text-emerald-600" />,
      title: 'Recibe tu pedido',
      description: 'Nuestro equipo entra en acción y confecciona tu pedido con los más altos estándares de calidad.',
      color: 'bg-emerald-50'
    }
  ]

  return (
    <div className="bg-white py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <AnimatedSection>
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-extrabold text-brand-darkest mb-4">
              ¿Cómo funciona TextilFlow?
            </h2>
            <p className="text-lg text-brand-dark max-w-2xl mx-auto">
              Hemos simplificado el proceso de producción textil para que tú solo te preocupes por el diseño.
            </p>
          </div>
        </AnimatedSection>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {/* Connector line for desktop */}
          <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-0.5 bg-gray-100 -z-10" />

          {steps.map((step, index) => (
            <AnimatedSection key={index} delay={0.1 * (index + 1)} className="flex flex-col items-center text-center">
              <div className={`w-24 h-24 ${step.color} rounded-full flex items-center justify-center mb-6 shadow-sm border border-white outline outline-8 outline-white hover:scale-110 transition-transform`}>
                {step.icon}
              </div>
              <h3 className="text-xl font-bold text-brand-darkest mb-3">
                <span className="text-gray-300 mr-2">{index + 1}.</span>
                {step.title}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {step.description}
              </p>
            </AnimatedSection>
          ))}
        </div>
      </div>
    </div>
  )
}
