import React from 'react'
import { Link } from 'react-router-dom'
import { Shirt } from 'lucide-react'

export const LandingFooter: React.FC = () => {
  return (
    <footer className="bg-brand-darkest text-white py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="col-span-1 md:col-span-2">
            <Link to="/" className="flex items-center space-x-2 mb-6">
              <div className="bg-white p-2 rounded-xl">
                <Shirt className="w-6 h-6 text-brand-darkest" />
              </div>
              <span className="text-2xl font-extrabold tracking-tight text-white">
                Textil<span className="text-brand-blue">Flow</span>
              </span>
            </Link>
            <p className="text-gray-400 max-w-sm mb-6 leading-relaxed">
              La plataforma integral para gestionar la personalización y producción de tus prendas con total claridad visual.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-brand-blue transition-colors text-xs font-bold">
                IG
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-brand-blue transition-colors text-xs font-bold">
                TW
              </a>
            </div>
          </div>
          
          <div>
            <h4 className="text-lg font-bold mb-6">Plataforma</h4>
            <ul className="space-y-4">
              <li><Link to="/catalog" className="text-gray-400 hover:text-white transition-colors">Catálogo</Link></li>
              <li><Link to="/login" className="text-gray-400 hover:text-white transition-colors">Iniciar sesión</Link></li>
              <li><Link to="/register" className="text-gray-400 hover:text-white transition-colors">Crear cuenta</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-bold mb-6">Legal</h4>
            <ul className="space-y-4">
              <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Términos de servicio</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Privacidad</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Contacto</a></li>
            </ul>
          </div>
        </div>
        
        <div className="pt-8 border-t border-gray-800 text-center text-gray-500 text-sm">
          <p>&copy; {new Date().getFullYear()} TextilFlow. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  )
}
