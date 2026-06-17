import React, { useState, useMemo, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { usersService } from './usersService'
import type { Profile } from '@/features/auth/types'
import { UserForm } from './UserForm'
import { Button } from '@/shared/components/Button'
import { Plus, Edit2, ShieldAlert, Search } from 'lucide-react'
import type { UserFormData } from './userSchemas'

export const UsersPage: React.FC = () => {
  const queryClient = useQueryClient()
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingProfile, setEditingProfile] = useState<Profile | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    if (isFormOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isFormOpen])

  const { data: profiles, isLoading, isError } = useQuery({
    queryKey: ['profiles'],
    queryFn: usersService.getProfiles,
  })

  const filteredProfiles = useMemo(() => {
    if (!profiles) return []
    if (!searchTerm) return profiles
    const term = searchTerm.toLowerCase()
    return profiles.filter(p => 
      p.full_name.toLowerCase().includes(term) ||
      p.role.toLowerCase().includes(term) ||
      (p.phone && p.phone.includes(term))
    )
  }, [profiles, searchTerm])

  const createMutation = useMutation({
    mutationFn: usersService.createProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profiles'] })
      setIsFormOpen(false)
      setError(null)
    },
    onError: (err: any) => {
      setError(err.message || 'Error al crear perfil')
    }
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Omit<UserFormData, 'id'> }) => 
      usersService.updateProfile(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profiles'] })
      setIsFormOpen(false)
      setEditingProfile(null)
      setError(null)
    },
    onError: (err: any) => {
      setError(err.message || 'Error al actualizar perfil')
    }
  })

  const handleCreateNew = () => {
    setEditingProfile(null)
    setIsFormOpen(true)
    setError(null)
  }

  const handleEdit = (profile: Profile) => {
    setEditingProfile(profile)
    setIsFormOpen(true)
    setError(null)
  }

  const handleCancel = () => {
    setIsFormOpen(false)
    setEditingProfile(null)
    setError(null)
  }

  const handleSubmit = async (data: UserFormData) => {
    if (editingProfile) {
      await updateMutation.mutateAsync({ id: editingProfile.id, data })
    } else {
      await createMutation.mutateAsync(data)
    }
  }

  if (isLoading) return <div className="text-brand-darkest font-medium text-lg">Cargando usuarios...</div>
  if (isError) return <div className="text-red-500 font-medium text-lg flex items-center"><ShieldAlert className="mr-2"/> Error al cargar usuarios</div>

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-brand-darkest tracking-tight">Gestión de Usuarios</h1>
          <p className="text-brand-dark mt-1">Administra los accesos y perfiles del sistema.</p>
        </div>
        {!isFormOpen && (
          <Button onClick={handleCreateNew} size="lg" className="rounded-full shadow-md">
            <Plus className="h-5 w-5 mr-2" />
            Nuevo Usuario
          </Button>
        )}
      </div>

      {error && (
        <div className="bg-red-50/80 backdrop-blur border border-red-200 text-red-700 p-4 rounded-2xl flex items-center shadow-sm">
          <ShieldAlert className="h-5 w-5 mr-3 shrink-0" />
          <span className="font-medium">{error}</span>
        </div>
      )}

      {isFormOpen ? (
        <div className="max-w-2xl mx-auto">
          <UserForm
            initialData={editingProfile}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
          />
        </div>
      ) : (
        <div className="bg-white rounded-[32px] shadow-sm border border-brand-light/30 overflow-hidden">
          <div className="p-6 border-b border-brand-light/30 flex items-center space-x-4">
            <div className="relative flex-1 max-w-md">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-brand-dark" />
              </div>
              <input 
                type="text" 
                placeholder="Buscar por nombre, teléfono o rol..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-11 pr-4 py-3 w-full rounded-2xl bg-brand-lightest/50 shadow-sm border border-brand-light/50 focus:ring-2 focus:ring-brand-blue text-sm transition-shadow outline-none text-brand-darkest"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-brand-light/30">
              <thead className="bg-brand-lightest/30">
                <tr>
                  <th scope="col" className="px-8 py-5 text-left text-xs font-bold text-brand-dark uppercase tracking-wider">Nombre</th>
                  <th scope="col" className="px-8 py-5 text-left text-xs font-bold text-brand-dark uppercase tracking-wider">Teléfono</th>
                  <th scope="col" className="px-8 py-5 text-left text-xs font-bold text-brand-dark uppercase tracking-wider">Rol</th>
                  <th scope="col" className="px-8 py-5 text-left text-xs font-bold text-brand-dark uppercase tracking-wider">Estado</th>
                  <th scope="col" className="px-8 py-5 text-left text-xs font-bold text-brand-dark uppercase tracking-wider">Creado</th>
                  <th scope="col" className="px-8 py-5 text-right"><span className="sr-only">Acciones</span></th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-brand-light/30">
                {filteredProfiles.map((profile) => (
                  <tr key={profile.id} className="hover:bg-brand-lightest/50 transition-colors group">
                    <td className="px-8 py-5 whitespace-nowrap">
                      <div className="text-sm font-bold text-brand-darkest">{profile.full_name}</div>
                    </td>
                    <td className="px-8 py-5 whitespace-nowrap">
                      <div className="text-sm font-medium text-brand-dark">{profile.phone || '—'}</div>
                    </td>
                    <td className="px-8 py-5 whitespace-nowrap">
                      <span className="px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full bg-brand-lightest text-brand-dark capitalize">
                        {profile.role}
                      </span>
                    </td>
                    <td className="px-8 py-5 whitespace-nowrap">
                      <span className={`px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full ${
                        profile.is_active ? 'bg-brand-green/20 text-brand-green' : 'bg-red-100 text-red-800'
                      }`}>
                        {profile.is_active ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="px-8 py-5 whitespace-nowrap text-sm font-medium text-brand-dark">
                      {new Date(profile.created_at).toLocaleDateString('es-ES')}
                    </td>
                    <td className="px-8 py-5 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => handleEdit(profile)}
                        className="p-2 text-brand-blue hover:bg-brand-blue/10 rounded-xl transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Edit2 className="h-5 w-5" />
                      </button>
                    </td>
                  </tr>
                ))}
                
                {filteredProfiles.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-8 py-12 text-center text-sm text-brand-dark font-medium">
                      No se encontraron usuarios.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
