import React from 'react'
import { MessageCircle, Mail, MapPin, Clock } from 'lucide-react'
import { AnimatedSection } from '@/shared/components/AnimatedSection'
import { landingContent } from './landingContent'

export const LandingContact: React.FC = () => {
  const { contact } = landingContent

  return (
    <div className="bg-brand-lightest/50 py-24 relative" id="contacto">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <AnimatedSection>
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-extrabold text-brand-darkest mb-4">
              Ponte en contacto
            </h2>
            <p className="text-brand-dark text-lg">
              ¿Tienes dudas o necesitas una cotización a gran escala? Escríbenos, nuestro equipo está listo para ayudarte.
            </p>
          </div>
        </AnimatedSection>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Info Card */}
          <AnimatedSection delay={0.1}>
            <div className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-100 h-full">
              <h3 className="text-2xl font-bold text-brand-darkest mb-8">Información</h3>
              
              <div className="space-y-6">
                <div className="flex items-start">
                  <div className="w-12 h-12 bg-brand-lightest text-brand-blue rounded-full flex items-center justify-center shrink-0 mr-4">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-brand-darkest">Dirección</h4>
                    <p className="text-brand-dark mt-1">{contact.address}</p>
                  </div>
                </div>

                <div className="flex items-start">
                  <div className="w-12 h-12 bg-brand-lightest text-brand-blue rounded-full flex items-center justify-center shrink-0 mr-4">
                    <Clock className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-brand-darkest">Horario de atención</h4>
                    <p className="text-brand-dark mt-1">{contact.schedule}</p>
                  </div>
                </div>
              </div>
            </div>
          </AnimatedSection>

          {/* Action Card */}
          <AnimatedSection delay={0.2}>
            <div className="bg-brand-darkest rounded-[32px] p-8 shadow-lg text-white h-full flex flex-col justify-center relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-brand-blue/20 rounded-full blur-[60px] -translate-y-1/2 translate-x-1/3 pointer-events-none"></div>
              
              <h3 className="text-2xl font-bold mb-8 relative z-10">Escríbenos directamente</h3>
              
              <div className="space-y-4 relative z-10">
                <a 
                  href={contact.whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center p-4 rounded-2xl bg-green-500 hover:bg-green-400 text-white transition-colors group"
                >
                  <MessageCircle className="w-6 h-6 mr-4 group-hover:scale-110 transition-transform" />
                  <div>
                    <div className="font-bold text-lg">WhatsApp</div>
                    <div className="text-green-100 text-sm">{contact.whatsapp}</div>
                  </div>
                </a>

                <a 
                  href={contact.emailLink}
                  className="w-full flex items-center p-4 rounded-2xl bg-white/10 hover:bg-white/20 text-white transition-colors border border-white/10 group"
                >
                  <Mail className="w-6 h-6 mr-4 group-hover:scale-110 transition-transform" />
                  <div>
                    <div className="font-bold text-lg">Correo Electrónico</div>
                    <div className="text-brand-light text-sm">{contact.email}</div>
                  </div>
                </a>
              </div>
            </div>
          </AnimatedSection>
        </div>
      </div>
    </div>
  )
}
