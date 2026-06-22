import React, { useRef, useState, useEffect } from 'react'
import { Upload, X } from 'lucide-react'
import { GarmentColorPreview } from './GarmentColorPreview'

interface CanvasConfig {
  logo?: {
    x: number
    y: number
    width: number
  }
  selectedColor: string
  recolorMode?: string
  previewNote?: string
}

interface PersonalizationStepProps {
  garmentImageUrl: string | null
  baseColor: string
  logoFile: File | null
  onLogoFileChange: (file: File | null) => void
  canvasConfig: CanvasConfig
  onCanvasConfigChange: (config: CanvasConfig) => void
}

export const PersonalizationStep: React.FC<PersonalizationStepProps> = ({
  garmentImageUrl,
  baseColor,
  logoFile,
  onLogoFileChange,
  canvasConfig,
  onCanvasConfigChange
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string | null>(null)

  // Ensure canvasConfig is updated with selected color properties
  useEffect(() => {
    if (baseColor && canvasConfig.selectedColor !== baseColor) {
      onCanvasConfigChange({
        ...canvasConfig,
        selectedColor: baseColor,
        recolorMode: 'threshold-luminance',
        previewNote: 'Vista previa referencial'
      })
    }
  }, [baseColor, canvasConfig, onCanvasConfigChange])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (!['image/png', 'image/jpeg'].includes(file.type)) {
        alert('El logo debe ser PNG o JPEG.')
        return
      }
      if (file.size > 2 * 1024 * 1024) {
        alert('El logo no debe superar los 2MB.')
        return
      }
      onLogoFileChange(file)
      const url = URL.createObjectURL(file)
      setLogoPreviewUrl(url)
      
      // Init logo config if not present
      onCanvasConfigChange({
        ...canvasConfig,
        logo: canvasConfig.logo || { x: 50, y: 50, width: 20 }
      })
    }
  }

  const handleRemoveLogo = () => {
    onLogoFileChange(null)
    setLogoPreviewUrl(null)
    const newConfig = { ...canvasConfig }
    delete newConfig.logo
    onCanvasConfigChange(newConfig)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleLogoConfigChange = (field: 'x' | 'y' | 'width', value: number) => {
    if (!canvasConfig.logo) return
    onCanvasConfigChange({
      ...canvasConfig,
      logo: {
        ...canvasConfig.logo,
        [field]: value
      }
    })
  }

  const logoStyle: React.CSSProperties = canvasConfig.logo ? {
    position: 'absolute',
    left: `${canvasConfig.logo.x}%`,
    top: `${canvasConfig.logo.y}%`,
    width: `${canvasConfig.logo.width}%`,
    transform: 'translate(-50%, -50%)',
    zIndex: 10
  } : {}

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      {/* PREVIEW CONTAINER */}
      <div className="w-full lg:w-1/2 flex flex-col items-center">
        <GarmentColorPreview
          imageUrl={garmentImageUrl}
          alt="Prenda"
          selectedColor={baseColor}
        >
          {logoPreviewUrl && canvasConfig.logo && (
            <img 
              src={logoPreviewUrl} 
              alt="Logo preview" 
              style={logoStyle}
              className="pointer-events-none drop-shadow-sm"
            />
          )}
        </GarmentColorPreview>
      </div>

      {/* CONTROLS */}
      <div className="w-full lg:w-1/2 space-y-8">


        <div>
          <h3 className="text-lg font-bold text-brand-darkest mb-4">Añadir Logo (Opcional)</h3>
          {!logoFile ? (
            <div>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/png, image/jpeg"
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-4 border-2 border-dashed border-gray-300 rounded-2xl text-brand-dark font-medium hover:border-brand-blue hover:text-brand-blue transition-colors flex flex-col items-center justify-center"
              >
                <Upload className="w-6 h-6 mb-2" />
                Subir logo (PNG, JPG)
                <span className="text-xs text-gray-400 mt-1">Máx. 2MB</span>
              </button>
            </div>
          ) : (
            <div className="bg-brand-lightest border border-gray-200 rounded-2xl p-4">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-bold text-brand-darkest truncate mr-4">
                  {logoFile.name}
                </span>
                <button
                  type="button"
                  onClick={handleRemoveLogo}
                  className="text-red-500 hover:bg-red-50 p-1.5 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {canvasConfig.logo && (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase">Posición X</label>
                    <input 
                      type="range" 
                      min="0" max="100" 
                      value={canvasConfig.logo.x}
                      onChange={(e) => handleLogoConfigChange('x', Number(e.target.value))}
                      className="w-full accent-brand-blue"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase">Posición Y</label>
                    <input 
                      type="range" 
                      min="0" max="100" 
                      value={canvasConfig.logo.y}
                      onChange={(e) => handleLogoConfigChange('y', Number(e.target.value))}
                      className="w-full accent-brand-blue"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase">Tamaño (%)</label>
                    <input 
                      type="range" 
                      min="5" max="100" 
                      value={canvasConfig.logo.width}
                      onChange={(e) => handleLogoConfigChange('width', Number(e.target.value))}
                      className="w-full accent-brand-blue"
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
