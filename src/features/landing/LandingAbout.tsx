import React from 'react'
import { AnimatedSection } from '@/shared/components/AnimatedSection'
import { landingContent } from './landingContent'

export const LandingAbout: React.FC = () => {
  return (
    <div className="bg-brand-darkest text-white py-24 relative overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-blue/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/3"></div>
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-brand-green/10 rounded-full blur-[100px] translate-y-1/3 -translate-x-1/3"></div>
      
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        <AnimatedSection>
          <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-blue to-brand-green flex items-center justify-center shadow-lg mb-8">
            <span className="text-white font-extrabold text-3xl">T</span>
          </div>
        </AnimatedSection>
        
        <AnimatedSection delay={0.1}>
          <h2 className="text-3xl md:text-5xl font-extrabold mb-8 tracking-tight">
            {landingContent.about.title}
          </h2>
        </AnimatedSection>

        <AnimatedSection delay={0.2}>
          <p className="text-xl md:text-2xl text-brand-light leading-relaxed font-medium">
            {landingContent.about.description}
          </p>
        </AnimatedSection>
      </div>
    </div>
  )
}
