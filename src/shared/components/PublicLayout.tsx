import React from 'react'
import { Outlet, Link, useNavigate } from 'react-router-dom'
import { LogOut, Shirt, LogIn } from 'lucide-react'
import { useAuth } from '@/features/auth/useAuth'
import { Layout } from './Layout'

export const PublicLayout: React.FC = () => {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await signOut()
    navigate('/login')
  }

  // Si el usuario está autenticado, le mostramos el Layout completo con el menú lateral
  if (profile) {
    return <Layout />
  }

  return (
    <div className="min-h-screen bg-brand-lightest font-sans flex flex-col text-brand-darkest overflow-hidden">
      {/* Top Header */}
      <header className="h-20 px-6 sm:px-10 flex items-center justify-between shrink-0 bg-white/80 backdrop-blur-md z-20 border-b border-gray-100 sticky top-0">
        <Link to="/" className="flex items-center space-x-2">
          <div className="bg-brand-darkest p-1.5 rounded-lg">
            <Shirt className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-extrabold tracking-tight text-brand-darkest">
            Textil<span className="text-brand-blue">Flow</span>
          </span>
        </Link>
        
        <div className="flex items-center space-x-4">
          <Link to="/catalog" className="hidden sm:block text-brand-dark font-semibold hover:text-brand-blue transition-colors">
            Catálogo
          </Link>
          
          {profile ? (
            <div className="flex items-center space-x-4">
              <Link to="/dashboard" className="text-sm font-bold bg-brand-lightest px-4 py-2 rounded-full hover:bg-gray-100 transition-colors">
                Ir al panel
              </Link>
              <button 
                onClick={handleLogout}
                className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center text-red-600 hover:bg-red-100 transition-colors"
                title="Cerrar sesión"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link to="/login" className="flex items-center text-sm font-bold text-white bg-brand-darkest px-5 py-2 rounded-full hover:bg-black transition-colors shadow-sm">
              <LogIn className="w-4 h-4 mr-2" />
              Iniciar sesión
            </Link>
          )}
        </div>
      </header>

      <main className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-10 pt-6">
        <div className="max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
