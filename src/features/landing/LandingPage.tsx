import React from 'react'
import { Navigate } from 'react-router-dom'
import { LandingHero } from './LandingHero'
import { LandingHowItWorks } from './LandingHowItWorks'
import { LandingCatalogPreview } from './LandingCatalogPreview'
import { LandingMaterials } from './LandingMaterials'
import { LandingAbout } from './LandingAbout'
import { LandingContact } from './LandingContact'
import { LandingFooter } from './LandingFooter'
import { useAuth } from '@/features/auth/useAuth'

export const LandingPage: React.FC = () => {
  const { session } = useAuth()

  if (session) {
    return <Navigate to="/catalog" replace />
  }

  return (
    <div className="min-h-screen bg-brand-lightest font-sans selection:bg-brand-blue selection:text-white">
      <LandingHero />
      <LandingAbout />
      <LandingCatalogPreview />
      <LandingHowItWorks />
      <LandingMaterials />
      <LandingContact />
      <LandingFooter />
    </div>
  )
}
