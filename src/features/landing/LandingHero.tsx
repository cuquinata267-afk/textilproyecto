import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Sparkles } from 'lucide-react'
import { AnimatedSection } from '@/shared/components/AnimatedSection'

export const LandingHero: React.FC = () => {
  return (
    <div className="relative overflow-hidden bg-brand-lightest pt-16 sm:pt-24 lg:pt-32 pb-16">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-brand-green/20 rounded-full blur-3xl"></div>
        <div className="absolute top-32 -right-24 w-[500px] h-[500px] bg-brand-blue/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="lg:grid lg:grid-cols-12 lg:gap-8">
          
          <div className="sm:text-center md:max-w-2xl md:mx-auto lg:col-span-6 lg:text-left flex flex-col justify-center">
            <AnimatedSection>
              <div className="inline-flex items-center rounded-full px-4 py-1.5 text-sm font-bold text-brand-blue bg-white shadow-sm border border-brand-blue/10 mb-6">
                <Sparkles className="w-4 h-4 mr-2" />
                <span>TextilFlow v1.0</span>
              </div>
            </AnimatedSection>
            
            <AnimatedSection delay={0.1}>
              <h1 className="text-4xl tracking-tight font-extrabold text-brand-darkest sm:text-5xl md:text-6xl lg:text-5xl xl:text-6xl">
                <span className="block">Personaliza tus prendas</span>
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-brand-blue to-brand-green mt-1">
                  de forma simple y ordenada
                </span>
              </h1>
            </AnimatedSection>

            <AnimatedSection delay={0.2}>
              <p className="mt-6 text-base text-brand-dark sm:text-lg sm:max-w-xl sm:mx-auto lg:mx-0 font-medium">
                Explora prendas, materiales, tallas y colores antes de solicitar tu pedido textil. Evita errores de comunicación y obtén exactamente lo que tu marca necesita.
              </p>
            </AnimatedSection>

            <AnimatedSection delay={0.3}>
              <div className="mt-8 sm:max-w-lg sm:mx-auto sm:text-center lg:text-left lg:mx-0 flex flex-col sm:flex-row gap-4">
                <Link
                  to="/catalog"
                  className="inline-flex items-center justify-center px-8 py-4 border border-transparent text-base font-bold rounded-full text-white bg-brand-darkest hover:bg-black transition-all shadow-md hover:shadow-xl hover:-translate-y-0.5"
                >
                  Ver catálogo
                  <ArrowRight className="ml-2 -mr-1 h-5 w-5" />
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center px-8 py-4 border-2 border-brand-darkest text-base font-bold rounded-full text-brand-darkest bg-transparent hover:bg-brand-darkest hover:text-white transition-all shadow-sm hover:shadow-md"
                >
                  Crear cuenta
                </Link>
              </div>
            </AnimatedSection>
          </div>

          <div className="mt-16 sm:mt-24 lg:mt-0 lg:col-span-6 relative">
            <AnimatedSection delay={0.4} className="h-full flex items-center justify-center relative">
              <div className="relative mx-auto w-full max-w-md rounded-[40px] shadow-2xl lg:max-w-none bg-white p-4 border border-white/50 rotate-[-2deg] hover:rotate-0 transition-transform duration-700">
                <img
                  className="w-full rounded-[32px] object-cover bg-gray-100"
                  src="https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&q=80&w=1000"
                  alt="Muestra de catálogo de ropa"
                />
                
                {/* Floating element 1 */}
                <div className="absolute -left-8 top-1/4 bg-white p-4 rounded-2xl shadow-xl border border-gray-100 hidden sm:flex items-center gap-3 animate-bounce" style={{ animationDuration: '3s' }}>
                  <div className="w-8 h-8 rounded-full bg-brand-blue/20 flex items-center justify-center">
                    <div className="w-4 h-4 rounded-full bg-brand-blue"></div>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-gray-500">Color seleccionado</div>
                    <div className="font-bold text-brand-darkest">Azul Marino</div>
                  </div>
                </div>

                {/* Floating element 2 */}
                <div className="absolute -right-8 bottom-1/4 bg-white p-4 rounded-2xl shadow-xl border border-gray-100 hidden sm:flex items-center gap-3 animate-bounce" style={{ animationDuration: '4s', animationDelay: '1s' }}>
                  <div className="w-8 h-8 rounded-full bg-brand-green/20 flex items-center justify-center text-brand-green font-bold text-xs">
                    M
                  </div>
                  <div>
                    <div className="text-xs font-bold text-gray-500">Talla elegida</div>
                    <div className="font-bold text-brand-darkest">Medium</div>
                  </div>
                </div>
              </div>
            </AnimatedSection>
          </div>
        </div>
      </div>
    </div>
  )
}
