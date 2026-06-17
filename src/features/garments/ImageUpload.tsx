import React, { useState, useRef, useEffect } from 'react'
import { Upload, X, Image as ImageIcon } from 'lucide-react'

interface ImageUploadProps {
  value?: string
  onChange: (file: File | null) => void
  error?: string
  disabled?: boolean
}

export const ImageUpload: React.FC<ImageUploadProps> = ({
  value,
  onChange,
  error,
  disabled
}) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(value || null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    // Sync external value changes (e.g. initialData load)
    if (value && typeof value === 'string') {
      setPreviewUrl(value)
    }
  }, [value])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Por favor selecciona una imagen válida.')
        return
      }
      const url = URL.createObjectURL(file)
      setPreviewUrl(url)
      onChange(file)
    }
  }

  const handleRemove = () => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl)
    }
    setPreviewUrl(null)
    onChange(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-brand-darkest">Imagen de la Prenda *</label>
      
      <div className={`relative border-2 border-dashed rounded-2xl p-4 text-center transition-all ${
        previewUrl ? 'border-brand-blue/50 bg-brand-lightest/20' : 
        error ? 'border-red-300 bg-red-50' : 
        'border-gray-300 hover:border-brand-blue/50 hover:bg-brand-lightest/50'
      } ${disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}>
        
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/*"
          disabled={disabled}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
        />

        {previewUrl ? (
          <div className="relative inline-block w-full max-w-[200px] aspect-square mx-auto">
            <img 
              src={previewUrl} 
              alt="Previsualización" 
              className="w-full h-full object-cover rounded-xl shadow-sm"
            />
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                handleRemove()
              }}
              disabled={disabled}
              className="absolute -top-2 -right-2 p-1.5 bg-white border border-red-100 text-red-500 rounded-full shadow-md hover:bg-red-50 hover:text-red-600 transition-colors z-10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="py-8 flex flex-col items-center justify-center text-gray-500">
            <div className="w-12 h-12 bg-gray-100 text-gray-400 rounded-full flex items-center justify-center mb-3">
              <Upload className="w-6 h-6" />
            </div>
            <p className="text-sm font-medium">Haz clic o arrastra una imagen aquí</p>
            <p className="text-xs text-gray-400 mt-1">PNG, JPG o WEBP (máx. 5MB)</p>
          </div>
        )}
      </div>
      
      {error && <p className="text-sm font-medium text-red-500">{error}</p>}
    </div>
  )
}
