export type OrderStatus = 
  | 'draft'
  | 'registered'
  | 'in_design'
  | 'observed'
  | 'design_approved'
  | 'in_production'
  | 'ready_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'rejected'

export type DesignStatus = 
  | 'draft'
  | 'approved'
  | 'rejected'

export interface Customer {
  id: string
  user_id: string | null
  name: string
  document_number: string | null
  email: string | null
  phone: string | null
  address: string | null
  notes: string | null
  created_by: string | null
  created_at: string
  updated_at: string
}

export interface CanvasConfig {
  logo?: {
    x: number
    y: number
    width: number
  }
  selectedColor: string
  garmentImageUrl: string
  materialId?: string
}

export interface Design {
  id: string
  garment_id: string
  material_id: string | null
  created_by: string | null
  customer_id: string | null
  name: string | null
  base_color: string
  logo_url: string | null
  preview_url: string | null
  canvas_config: CanvasConfig
  status: DesignStatus
  observation: string | null
  created_at: string
  updated_at: string
}

export interface Order {
  id: string
  order_code: string
  customer_id: string
  status: OrderStatus
  created_by: string | null
  assigned_designer: string | null
  assigned_production: string | null
  estimated_delivery_date: string | null
  delivered_at: string | null
  notes: string | null
  subtotal: number
  total: number
  created_at: string
  updated_at: string
  customer?: Customer // For joins
}

export interface OrderItem {
  id: string
  order_id: string
  garment_id: string
  material_id: string | null
  design_id: string | null
  size: string
  quantity: number
  unit_price: number
  total_price: number
  notes: string | null
  color: string | null
  created_at: string
  // For joins:
  garment?: any
  material?: any
  design?: Design
}

export interface OrderStatusHistory {
  id: string
  order_id: string
  previous_status: OrderStatus | null
  new_status: OrderStatus
  changed_by: string | null
  comment: string | null
  created_at: string
  changed_by_user?: {
    email: string
  }
}
