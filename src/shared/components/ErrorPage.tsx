import React from 'react'
import { useRouteError, Link, isRouteErrorResponse } from 'react-router-dom'
import { Button } from './Button'
import { AlertTriangle } from 'lucide-react'

export const ErrorPage: React.FC = () => {
  const error = useRouteError()
  let errorMessage = 'Ha ocurrido un error inesperado.'
  
  if (isRouteErrorResponse(error)) {
    errorMessage = error.statusText || error.data?.message || errorMessage
  } else if (error instanceof Error) {
    errorMessage = error.message
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-brand-lightest p-4 font-sans">
      <div className="bg-white p-10 rounded-[32px] shadow-sm border border-brand-light/30 max-w-md w-full text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-red-500"></div>
        
        <div className="w-20 h-20 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <AlertTriangle className="h-10 w-10 text-red-500" />
        </div>
        
        <h1 className="text-3xl font-extrabold text-brand-darkest mb-3">Ocurrió un error</h1>
        <p className="text-brand-dark font-medium mb-6">
          Lo sentimos, no pudimos cargar la página solicitada.
        </p>
        
        {import.meta.env.DEV && (
          <div className="bg-gray-50 text-left p-4 rounded-xl text-xs text-gray-700 font-mono overflow-auto mb-8 border border-gray-200">
            <p className="font-bold mb-1 text-gray-900">Detalles técnicos (solo visible en desarrollo):</p>
            {errorMessage}
          </div>
        )}
        
        <Link to="/">
          <Button size="lg" className="w-full">Volver al inicio</Button>
        </Link>
      </div>
    </div>
  )
}
