import { supabase } from '@/shared/lib/supabase'
import type { BillingSettings, OrderDocument } from './types'

export const billingService = {
  /**
   * Obtiene la configuración de facturación actual
   */
  async getBillingSettings(): Promise<BillingSettings> {
    const { data, error } = await supabase
      .from('billing_settings')
      .select('*')
      .limit(1)
      .maybeSingle()

    if (error) throw error
    
    // Default fallback in case migration hasn't inserted the initial row
    if (!data) {
      return {
        id: '',
        business_name: 'TextilFlow S.R.L.',
        business_nit: '0000000000',
        business_address: 'Dirección Principal, Ciudad',
        business_phone: '000-0000',
        business_email: 'contacto@textilflow.com',
        default_tax_rate: 0,
        receipt_footer: 'Documento no válido como factura fiscal. Prototipo académico.'
      }
    }
    
    return data as BillingSettings
  },

  /**
   * Actualiza la configuración de facturación
   */
  async updateBillingSettings(id: string, settings: Partial<BillingSettings>): Promise<void> {
    const { error } = await supabase
      .from('billing_settings')
      .update({
        ...settings,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)

    if (error) throw error
  },

  /**
   * Genera un nuevo documento (recibo) para una orden
   */
  async generateOrderDocument(
    orderId: string, 
    userId: string, 
    totals: { subtotal: number, discount_total: number, tax_total: number, total: number }
  ): Promise<OrderDocument> {
    const docNumber = `REC-${Date.now().toString().slice(-6)}`
    
    const { data, error } = await supabase
      .from('order_documents')
      .insert({
        order_id: orderId,
        document_type: 'receipt',
        document_number: docNumber,
        subtotal: totals.subtotal,
        discount_total: totals.discount_total,
        tax_total: totals.tax_total,
        total: totals.total,
        created_by: userId
      })
      .select()
      .single()

    if (error) throw error
    return data as OrderDocument
  },
  
  /**
   * Obtiene el documento de una orden si existe
   */
  async getDocumentForOrder(orderId: string): Promise<OrderDocument | null> {
    const { data, error } = await supabase
      .from('order_documents')
      .select('*')
      .eq('order_id', orderId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()
      
    if (error) return null
    return data as OrderDocument | null
  }
}
