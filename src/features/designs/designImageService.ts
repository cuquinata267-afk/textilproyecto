import { supabase } from '@/shared/lib/supabase'

export const designImageService = {
  /**
   * Sube un archivo de logo al bucket "logos".
   * El nombre del archivo se hace único usando el ID del usuario y un timestamp.
   */
  uploadLogo: async (file: File, userId: string): Promise<string> => {
    // Validar tipo y tamaño
    if (!['image/png', 'image/jpeg'].includes(file.type)) {
      throw new Error('El logo debe ser una imagen PNG o JPEG.')
    }
    
    if (file.size > 2 * 1024 * 1024) { // 2MB
      throw new Error('El logo no debe pesar más de 2MB.')
    }

    const fileExt = file.name.split('.').pop()
    const fileName = `${userId}_${Date.now()}.${fileExt}`
    const filePath = `${userId}/${fileName}`

    const { error: uploadError } = await supabase.storage
      .from('logos')
      .upload(filePath, file)

    if (uploadError) {
      console.error('Error uploading logo:', uploadError)
      throw new Error('No se pudo subir el logo. Intenta nuevamente.')
    }

    const { data } = supabase.storage
      .from('logos')
      .getPublicUrl(filePath)

    return data.publicUrl
  }
}
