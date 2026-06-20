import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, LogIn, UserPlus } from 'lucide-react'

export const LandingHero: React.FC = () => {
  return (
    <div className="relative overflow-hidden bg-brand-lightest pt-24 pb-16 lg:pt-32 lg:pb-24">
      {/* Background decoration elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-[20%] -right-[10%] w-[70%] h-[70%] rounded-full bg-gradient-to-bl from-brand-light/60 to-transparent blur-3xl" />
        <div className="absolute top-[40%] -left-[15%] w-[50%] h-[50%] rounded-full bg-gradient-to-tr from-[#75AFC2]/20 to-transparent blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
        <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold text-brand-darkest tracking-tight mb-6">
          Personaliza tus prendas de forma simple, <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-blue to-purple-600">visual</span> y ordenada.
        </h1>
        <p className="mx-auto max-w-2xl text-lg md:text-xl text-brand-dark mb-10 leading-relaxed">
          Crea pedidos textiles con materiales, colores y tallas claras antes de pasar a producción. Todo en un solo lugar.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/catalog"
            className="w-full sm:w-auto px-8 py-4 rounded-full bg-brand-darkest text-white font-bold text-lg hover:bg-black transition-all shadow-xl hover:shadow-2xl hover:-translate-y-1 flex items-center justify-center group"
          >
            Ver catálogo
            <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
          </Link>
          <div className="flex w-full sm:w-auto gap-4">
            <Link
              to="/login"
              className="flex-1 sm:flex-none px-6 py-4 rounded-full bg-white text-brand-darkest font-bold text-lg border border-gray-200 hover:border-brand-blue hover:text-brand-blue transition-colors flex items-center justify-center shadow-sm"
            >
              <LogIn className="w-5 h-5 mr-2" />
              Iniciar sesión
            </Link>
            <Link
              to="/register"
              className="flex-1 sm:flex-none px-6 py-4 rounded-full bg-brand-blue/10 text-brand-blue font-bold text-lg border border-transparent hover:bg-brand-blue/20 transition-colors flex items-center justify-center"
            >
              <UserPlus className="w-5 h-5 mr-2" />
              Crear cuenta
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
