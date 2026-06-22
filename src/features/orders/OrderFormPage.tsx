import React, { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { ArrowLeft, ChevronRight, CheckCircle2, Loader2, AlertTriangle } from 'lucide-react'
import { useAuth } from '@/features/auth/useAuth'
import { catalogService } from '@/features/catalog/catalogService'
import { ordersService } from './ordersService'
import { designImageService } from '@/features/designs/designImageService'
import { PersonalizationStep } from './PersonalizationStep'
import { OrderSummary } from './OrderSummary'
import { OrderColorSelector } from './OrderColorSelector'
import { createOrderSchema, normalizeColors } from './orderSchemas'
import { GarmentImagePreview } from '@/shared/components/GarmentImagePreview'
import { discountService } from '../pricing/discountService'
import { z } from 'zod'

// Simple definition of steps
const STEPS = [
  { id: 1, title: 'Prenda' },
  { id: 2, title: 'Opciones' },
  { id: 3, title: 'Personalización' },
  { id: 4, title: 'Confirmación' }
]

export const OrderFormPage: React.FC = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const garmentId = searchParams.get('garmentId')
  const { session, profile } = useAuth()
  
  const [currentStep, setCurrentStep] = useState(1)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  
  // State for form values
  const [selectedGarmentId, setSelectedGarmentId] = useState<string>(garmentId || '')
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>('')
  const [selectedSize, setSelectedSize] = useState<string>('')
  const [selectedColor, setSelectedColor] = useState<string>('')
  const [quantity, setQuantity] = useState<number>(1)
  const [notes, setNotes] = useState<string>('')
  const [paymentMethod, setPaymentMethod] = useState<string>('Transferencia')
  
  // Personalization State
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [canvasConfig, setCanvasConfig] = useState<any>({ selectedColor: '#FFFFFF' })

  // Pricing Data
  const { data: discountTiers = [] } = useQuery({
    queryKey: ['discountTiers'],
    queryFn: discountService.getActiveDiscountTiers
  })

  const { data: billingSettings } = useQuery({
    queryKey: ['billingSettings'],
    queryFn: async () => {
      const { data } = await supabase.from('billing_settings').select('default_tax_rate').limit(1).maybeSingle()
      return data || { default_tax_rate: 0 }
    }
  })

  const { data: catalog = [], isLoading: loadingCatalog } = useQuery({
    queryKey: ['catalog'],
    queryFn: catalogService.getCatalog,
    enabled: currentStep === 1
  })

  const { data: selectedGarment } = useQuery({
    queryKey: ['garment', selectedGarmentId],
    queryFn: () => catalogService.getGarmentById(selectedGarmentId),
    enabled: !!selectedGarmentId
  })

  const createOrderMutation = useMutation({
    mutationFn: async () => {
      if (!session?.user) throw new Error("No autenticado")
      if (!profile) throw new Error("Perfil no encontrado")
      
      const customer = await ordersService.getOrCreateCustomerForCurrentUser(
        session.user.id,
        session.user.email!,
        profile.full_name,
        profile.phone
      )

      let logoUrl = null
      if (logoFile) {
        logoUrl = await designImageService.uploadLogo(logoFile, session.user.id)
      }

      const orderId = await ordersService.createOrderWithCustomization(
        customer,
        session.user.id,
        {
          garment_id: selectedGarmentId,
          material_id: selectedMaterialId,
          size: selectedSize,
          color: selectedColor,
          quantity,
          notes,
          canvas_config: canvasConfig,
          payment_method: paymentMethod
        },
        logoUrl
      )
      return orderId
    },
    onSuccess: (orderId) => {
      navigate(`/orders/${orderId}`)
    },
    onError: (err: any) => {
      setErrorMsg(err.message || 'Ocurrió un error al procesar tu pedido.')
    }
  })

  // Set default material, size, color when garment is loaded
  useEffect(() => {
    if (selectedGarment && currentStep === 2) {
      if (!selectedMaterialId && selectedGarment.materials.length > 0) {
        const defaultMat = selectedGarment.materials.find((m: any) => m.is_default) || selectedGarment.materials[0]
        setSelectedMaterialId(defaultMat.material.id)
      }
      if (!selectedSize && selectedGarment.available_sizes.length > 0) {
        setSelectedSize(selectedGarment.available_sizes[0])
      }
      
      const normalizedColors = normalizeColors(selectedGarment.available_colors)
      if (!selectedColor) {
        const defaultColor = normalizedColors.length > 0 ? normalizedColors[0] : '#000000'
        setSelectedColor(defaultColor)
        setCanvasConfig((prev: any) => ({ ...prev, selectedColor: defaultColor }))
      }
    }
  }, [selectedGarment, currentStep, selectedColor])

  // Move to step 2 automatically if we came with a garmentId
  useEffect(() => {
    if (garmentId && currentStep === 1) {
      setCurrentStep(2)
    }
  }, [garmentId, currentStep])


  const validateStep = (step: number): boolean => {
    setErrorMsg(null)
    if (step === 1) {
      if (!selectedGarmentId) {
        setErrorMsg('Por favor, selecciona una prenda.')
        return false
      }
    }
    if (step === 2) {
      if (!selectedMaterialId || !selectedSize || !selectedColor || quantity < 1) {
        setErrorMsg('Por favor, completa todas las opciones obligatorias.')
        return false
      }
      if (!/^#[0-9A-Fa-f]{6}$/.test(selectedColor)) {
        setErrorMsg('Selecciona un color válido para continuar.')
        return false
      }
    }
    return true
  }

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(p => Math.min(p + 1, 4))
    }
  }

  const prevStep = () => {
    setCurrentStep(p => Math.max(p - 1, 1))
    setErrorMsg(null)
  }

  const handleSubmit = () => {
    if (validateStep(3)) {
      createOrderMutation.mutate()
    }
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {loadingCatalog ? (
              <div className="col-span-full text-center py-12 text-gray-400">Cargando catálogo...</div>
            ) : (
              catalog.map(g => (
                <div 
                  key={g.id}
                  onClick={() => setSelectedGarmentId(g.id)}
                  className={`cursor-pointer rounded-3xl p-4 border-2 transition-all ${selectedGarmentId === g.id ? 'border-brand-blue bg-blue-50 shadow-md' : 'border-gray-100 hover:border-gray-300'}`}
                >
                  <div className="aspect-[4/5] bg-white rounded-2xl overflow-hidden mb-4 relative">
                    <GarmentImagePreview
                      imageUrl={g.base_image_url}
                      alt={g.name}
                      mode="thumbnail"
                    />
                    {selectedGarmentId === g.id && (
                      <div className="absolute top-2 right-2 bg-brand-blue text-white rounded-full p-1">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                    )}
                  </div>
                  <h3 className="font-bold text-brand-darkest truncate">{g.name}</h3>
                  <p className="text-sm text-brand-dark">Desde ${g.default_price.toFixed(2)}</p>
                </div>
              ))
            )}
          </div>
        )

      case 2:
        if (!selectedGarment) return <div className="text-center py-12">Cargando detalles de la prenda...</div>
        return (
          <div className="space-y-8 bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-sm">
            <div className="flex gap-6 items-center border-b border-gray-100 pb-6">
              <div className="w-24 h-24 bg-gray-50 rounded-xl overflow-hidden">
                <GarmentImagePreview
                  imageUrl={selectedGarment.base_image_url}
                  alt={selectedGarment.name}
                  mode="thumbnail"
                />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-brand-darkest">{selectedGarment.name}</h2>
                <span className="text-sm text-gray-500 uppercase tracking-wider">{selectedGarment.category.name}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Material</label>
                <select 
                  value={selectedMaterialId} 
                  onChange={e => setSelectedMaterialId(e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-brand-blue"
                >
                  <option value="" disabled>Selecciona un material</option>
                  {selectedGarment.materials.map(m => (
                    <option key={m.material.id} value={m.material.id}>
                      {m.material.name} (+${m.material.extra_price.toFixed(2)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Talla</label>
                <div className="flex flex-wrap gap-2">
                  {selectedGarment.available_sizes.map(size => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`px-4 py-2 rounded-xl font-bold text-sm transition-colors border ${
                        selectedSize === size 
                          ? 'bg-brand-darkest text-white border-brand-darkest' 
                          : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div className="col-span-full md:col-span-1">
                <OrderColorSelector 
                  colors={normalizeColors(selectedGarment.available_colors)}
                  value={selectedColor}
                  onChange={(c) => {
                    setSelectedColor(c)
                    setCanvasConfig((p: any) => ({...p, selectedColor: c}))
                  }}
                  allowCustom={true}
                  label="Color"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Cantidad</label>
                <input 
                  type="number" 
                  min="1"
                  value={quantity}
                  onChange={e => setQuantity(Number(e.target.value))}
                  className="w-full p-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-brand-blue"
                />
              </div>

              <div className="col-span-full">
                <label className="block text-sm font-bold text-gray-700 mb-2">Observaciones (Opcional)</label>
                <textarea 
                  rows={3}
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="Instrucciones especiales para el pedido..."
                  className="w-full p-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-brand-blue resize-none"
                />
              </div>
            </div>
          </div>
        )

      case 3:
        if (!selectedGarment) return null
        return (
          <PersonalizationStep
            garmentImageUrl={selectedGarment.base_image_url}
            baseColor={selectedColor}
            logoFile={logoFile}
            onLogoFileChange={setLogoFile}
            canvasConfig={canvasConfig}
            onCanvasConfigChange={setCanvasConfig}
          />
        )

      case 4:
        if (!selectedGarment) return null
        const selectedMat = selectedGarment.materials.find(m => m.material.id === selectedMaterialId)
        return (
          <>
            <OrderSummary 
              garmentName={selectedGarment?.name || ''}
              garmentPrice={Number(selectedGarment?.default_price) || 0}
              materialName={selectedMat?.material.name || ''}
              materialPrice={Number(selectedMat?.material.extra_price) || 0}
              size={selectedSize}
              color={selectedColor}
              quantity={quantity}
              notes={notes}
              hasLogo={!!logoFile || Object.keys(canvasConfig).length > 1}
              discountTiers={discountTiers}
              taxRate={Number(billingSettings?.default_tax_rate) || 0}
            />
            
            <div className="mt-8 bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
              <h4 className="font-bold text-lg mb-4 text-brand-darkest">Método de Pago</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {['Transferencia', 'QR', 'Efectivo', 'Otro'].map(method => (
                  <button
                    key={method}
                    onClick={() => setPaymentMethod(method)}
                    className={`py-3 px-4 rounded-xl border-2 font-bold text-sm transition-all ${
                      paymentMethod === method 
                        ? 'border-brand-blue bg-blue-50 text-brand-blue' 
                        : 'border-gray-100 text-gray-500 hover:border-gray-200'
                    }`}
                  >
                    {method}
                  </button>
                ))}
              </div>
            </div>
          </>
        )
      
      default: return null
    }
  }

  return (
    <div className="max-w-6xl mx-auto py-8">
      <div className="mb-8 flex items-center justify-between">
        <button 
          onClick={() => navigate('/catalog')}
          className="inline-flex items-center text-gray-500 hover:text-brand-darkest font-medium transition-colors"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Volver al catálogo
        </button>
        <h1 className="text-2xl font-extrabold text-brand-darkest">Nuevo Pedido</h1>
      </div>

      {/* Stepper Header */}
      <div className="mb-12">
        <div className="flex items-center justify-between relative">
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-gray-100 rounded-full -z-10"></div>
          <div 
            className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-brand-darkest rounded-full -z-10 transition-all duration-500"
            style={{ width: `${((currentStep - 1) / (STEPS.length - 1)) * 100}%` }}
          ></div>

          {STEPS.map((step) => {
            const isActive = step.id === currentStep
            const isCompleted = step.id < currentStep
            return (
              <div key={step.id} className="flex flex-col items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-colors border-4 border-brand-lightest shadow-sm
                  ${isActive ? 'bg-brand-darkest text-white' : 
                    isCompleted ? 'bg-brand-darkest text-white' : 'bg-gray-200 text-gray-500'}
                `}>
                  {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : step.id}
                </div>
                <span className={`mt-2 text-xs font-bold uppercase tracking-wider ${isActive ? 'text-brand-darkest' : 'text-gray-400'}`}>
                  {step.title}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {errorMsg && (
        <div className="mb-8 p-4 bg-red-50 text-red-600 rounded-2xl flex items-start border border-red-100">
          <AlertTriangle className="w-5 h-5 mr-3 flex-shrink-0 mt-0.5" />
          <p className="font-medium">{errorMsg}</p>
        </div>
      )}

      {/* Content */}
      <div className="min-h-[400px] mb-8">
        {renderStepContent()}
      </div>

      {/* Navigation Footer */}
      <div className="flex justify-between items-center pt-6 border-t border-gray-100">
        <button
          type="button"
          onClick={prevStep}
          disabled={currentStep === 1 || createOrderMutation.isPending}
          className="px-6 py-3 font-bold text-gray-500 hover:text-brand-darkest disabled:opacity-50 transition-colors"
        >
          Atrás
        </button>

        {currentStep < 4 ? (
          <button
            type="button"
            onClick={nextStep}
            className="px-8 py-3 bg-brand-darkest text-white font-bold rounded-xl hover:bg-black transition-colors flex items-center"
          >
            Siguiente
            <ChevronRight className="w-5 h-5 ml-2" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={createOrderMutation.isPending}
            className="px-8 py-3 bg-brand-blue text-white font-bold rounded-xl hover:bg-blue-700 transition-colors flex items-center shadow-lg disabled:opacity-70"
          >
            {createOrderMutation.isPending ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Procesando...
              </>
            ) : (
              <>
                Confirmar Pedido
                <CheckCircle2 className="w-5 h-5 ml-2" />
              </>
            )}
          </button>
        )}
      </div>
    </div>
  )
}
