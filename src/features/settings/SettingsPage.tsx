import React from 'react'

export const SettingsPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-brand-darkest tracking-tight">Configuración</h1>
        <p className="text-brand-dark mt-1">Administra los ajustes de tu cuenta y la aplicación.</p>
      </div>

      <div className="bg-white p-12 rounded-[32px] shadow-sm border border-brand-light/30 flex flex-col items-center justify-center text-center">
        <div className="w-20 h-20 bg-brand-lightest rounded-2xl flex items-center justify-center mb-6 shadow-inner">
          <svg className="w-10 h-10 text-brand-dark" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-brand-darkest mb-3">Módulo de configuración en desarrollo</h2>
        <p className="text-brand-dark max-w-md">
          Esta sección estará disponible próximamente con opciones para personalizar tu experiencia en TextilFlow.
        </p>
      </div>
    </div>
  )
}
