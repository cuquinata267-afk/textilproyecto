import React from 'react'
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/features/auth/useAuth'
import { LogOut, Users, User, LayoutDashboard, Settings, BookOpen, Tags, Layers, Shirt, PackageSearch, BarChart3, Percent, FileText } from 'lucide-react'

export const Layout: React.FC = () => {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = async () => {
    await signOut()
    navigate('/login')
  }

  const navItems = [
    { name: 'Catálogo', path: '/catalog', icon: BookOpen, roles: ['superadmin', 'admin', 'sales', 'designer', 'production', 'client'] },
    { name: 'Panel', path: '/dashboard', icon: LayoutDashboard, roles: ['superadmin', 'admin', 'sales', 'designer', 'production', 'client'] },
    { name: 'Pedidos', path: '/orders', icon: PackageSearch, roles: ['superadmin', 'admin', 'sales', 'designer', 'production', 'client'] },
    { name: 'Reportes', path: '/admin/reports', icon: BarChart3, roles: ['superadmin', 'admin'] },
    { name: 'Categorías', path: '/admin/categories', icon: Tags, roles: ['superadmin', 'admin'] },
    { name: 'Materiales', path: '/admin/materials', icon: Layers, roles: ['superadmin', 'admin'] },
    { name: 'Prendas', path: '/admin/garments', icon: Shirt, roles: ['superadmin', 'admin'] },
    { name: 'Descuentos', path: '/admin/discounts', icon: Percent, roles: ['superadmin', 'admin'] },
    { name: 'Facturación', path: '/admin/billing-settings', icon: FileText, roles: ['superadmin', 'admin'] },
    { name: 'Usuarios', path: '/admin/users', icon: Users, roles: ['superadmin'] },
    { name: 'Mi Perfil', path: '/profile', icon: User, roles: ['superadmin', 'admin', 'sales', 'designer', 'production', 'client'] },
    { name: 'Configuración', path: '/settings', icon: Settings, roles: ['superadmin', 'admin', 'sales', 'designer', 'production', 'client'] },
  ]

  return (
    <div className="min-h-screen bg-brand-lightest font-sans flex text-brand-darkest overflow-hidden">
      {/* Sidebar */}
      <aside className="w-72 bg-brand-darkest text-brand-lightest flex flex-col py-8 px-4 rounded-r-[40px] shadow-2xl relative z-10 m-2 my-4">
        <div className="flex items-center px-4 mb-12">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-blue to-brand-green flex items-center justify-center shadow-lg mr-4">
            <span className="text-white font-bold text-xl">T</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white uppercase">TextilFlow</h1>
        </div>
        
        <nav className="flex-1 space-y-2">
          {navItems.filter(item => profile && item.roles.includes(profile.role)).map((item) => {
            const isActive = location.pathname.startsWith(item.path)
            const Icon = item.icon
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center px-4 py-3 rounded-2xl transition-all duration-300 group ${
                  isActive 
                    ? 'bg-brand-light text-brand-darkest shadow-md font-semibold' 
                    : 'text-brand-light hover:bg-brand-dark hover:text-white'
                }`}
              >
                <Icon className={`mr-4 h-5 w-5 transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} />
                {item.name}
              </Link>
            )
          })}
        </nav>

        <div className="mt-auto pt-6 px-2">
          <div className="bg-brand-dark rounded-3xl p-4 flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-full bg-brand-lightest flex items-center justify-center mb-3 shadow-inner">
              <User className="h-8 w-8 text-brand-darkest" />
            </div>
            <p className="font-bold text-white text-sm mb-1 line-clamp-1">{profile?.full_name}</p>
            <p className="text-xs text-brand-light capitalize mb-4 bg-brand-darkest px-3 py-1 rounded-full">{profile?.role}</p>
            
            <button
              onClick={handleLogout}
              className="flex w-full items-center justify-center px-4 py-2 text-sm font-semibold rounded-xl bg-white text-brand-darkest hover:bg-red-50 hover:text-red-600 transition-colors shadow-sm"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Cerrar sesión
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto custom-scrollbar">
        {/* Top Header */}
        <header className="h-24 px-10 flex items-center justify-between shrink-0 sticky top-0 bg-brand-lightest/80 backdrop-blur-md z-20">
          <h2 className="text-3xl font-bold text-brand-darkest tracking-tight">
            {navItems.find(item => location.pathname.startsWith(item.path))?.name || 'TextilFlow'}
          </h2>
          <div className="flex items-center space-x-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-brand-dark" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input 
                type="text" 
                placeholder="Buscar..." 
                className="pl-11 pr-4 py-3 w-72 rounded-full bg-white shadow-sm border-none focus:ring-2 focus:ring-brand-blue text-sm transition-shadow"
              />
            </div>
            <button className="w-12 h-12 rounded-full bg-white shadow-sm flex items-center justify-center text-brand-darkest hover:bg-brand-light transition-colors">
              <LogOut className="h-5 w-5" onClick={handleLogout} />
            </button>
          </div>
        </header>

        <div className="p-10 pt-4 flex-1">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
