import React from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/shared/components/Button'

export const UnauthorizedPage: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-brand-lightest p-4">
      <div className="bg-white p-10 rounded-[32px] shadow-sm border border-brand-light/30 max-w-md w-full text-center">
        <h1 className="text-4xl font-extrabold text-red-600 mb-4">Acceso Denegado</h1>
        <p className="text-brand-dark font-medium mb-8">No tienes permisos para ver esta página.</p>
        <Link to="/">
          <Button size="lg" className="w-full">Volver al inicio</Button>
        </Link>
      </div>
    </div>
  )
}
