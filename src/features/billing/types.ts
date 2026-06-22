export interface BillingSettings {
  id: string
  business_name: string
  business_nit: string
  business_address: string
  business_phone: string
  business_email: string
  default_tax_rate: number
  receipt_footer: string
}

export interface OrderDocument {
  id: string
  order_id: string
  document_type: 'receipt' | 'proforma'
  document_number: string
  pdf_url: string | null
  subtotal: number
  discount_total: number
  tax_total: number
  total: number
  created_by: string | null
  created_at: string
}
