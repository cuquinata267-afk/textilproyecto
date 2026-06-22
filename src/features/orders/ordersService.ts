import { supabase } from '@/shared/lib/supabase'
import type { Order, OrderItem, Customer, Design, OrderStatus } from './types'
import type { CreateOrderFormValues } from './orderSchemas'
import { calculateOrderItemPrice, calculateOrderTotals } from '../pricing/pricingUtils'
import { discountService } from '../pricing/discountService'

export const ordersService = {
  /**
   * Obtiene o crea el cliente asociado al usuario logueado actualmente.
   */
  async getOrCreateCustomerForCurrentUser(userId: string, email: string, fullName: string, phone: string | null = null): Promise<Customer> {
    // 1. Buscar si ya existe el customer
    const { data: existingCustomer, error: searchError } = await supabase
      .from('customers')
      .select('*')
      .eq('user_id', userId)
      .limit(1)
      .maybeSingle()

    if (searchError && searchError.code !== 'PGRST116') { // PGRST116 is "No rows found"
      throw searchError
    }

    if (existingCustomer) {
      return existingCustomer
    }

    // 2. Si no existe, crearlo
    const { data: newCustomer, error: insertError } = await supabase
      .from('customers')
      .insert({
        user_id: userId,
        name: fullName,
        email: email,
        phone: phone,
        created_by: userId
      })
      .select()
      .single()

    if (insertError) {
      console.error('Error creating customer:', insertError)
      throw new Error('No se pudo crear el perfil de cliente para el pedido.')
    }

    return newCustomer
  },

  /**
   * Genera un código de pedido aleatorio. En un sistema real se puede usar una secuencia o UUID truncado.
   */
  generateOrderCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    let code = 'ORD-'
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return code
  },

  /**
   * Crea un pedido completo con su diseño y sus items.
   */
  async createOrderWithCustomization(
    customer: Customer,
    userId: string,
    values: CreateOrderFormValues,
    logoUrl: string | null
  ): Promise<string> {
    
    // Obtener precios reales para no confiar ciegamente en el front
    const { data: garment } = await supabase.from('garments').select('default_price, name').eq('id', values.garment_id).single()
    const { data: material } = await supabase.from('materials').select('extra_price').eq('id', values.material_id).single()
    
    if (!garment || !material) {
      throw new Error('Prenda o material no encontrado en la base de datos.')
    }

    // Fetch active discounts and tax rate
    const discountTiers = await discountService.getActiveDiscountTiers()
    const { data: settings } = await supabase.from('billing_settings').select('default_tax_rate').limit(1).maybeSingle()
    const taxRate = settings?.default_tax_rate ? Number(settings.default_tax_rate) : 0

    const itemPricing = calculateOrderItemPrice({
      basePrice: Number(garment.default_price),
      materialExtraPrice: Number(material.extra_price),
      quantity: values.quantity,
      discountTiers
    })

    const orderTotals = calculateOrderTotals({
      items: [itemPricing], // Assuming single item per order form right now
      taxRate
    })

    // 1. Si hay logoUrl o canvasConfig, creamos un Design
    let designId: string | null = null
    const hasPersonalization = logoUrl || (values.canvas_config && Object.keys(values.canvas_config).length > 0)

    if (hasPersonalization) {
      const { data: design, error: designError } = await supabase
        .from('designs')
        .insert({
          garment_id: values.garment_id,
          material_id: values.material_id,
          created_by: userId,
          customer_id: customer.id,
          name: `Diseño para ${garment.name}`,
          base_color: values.color,
          logo_url: logoUrl,
          canvas_config: values.canvas_config || {},
          status: 'draft'
        })
        .select()
        .single()

      if (designError) {
        console.error('Error creating design:', designError)
        throw new Error('Error al registrar la personalización del pedido.')
      }
      designId = design.id
    }

    // 2. Crear el Order
    const orderCode = this.generateOrderCode()
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        order_code: orderCode,
        customer_id: customer.id,
        status: 'draft',
        created_by: userId,
        notes: values.notes || null,
        subtotal: orderTotals.subtotal,
        discount_total: orderTotals.discountTotal,
        tax_total: orderTotals.taxTotal,
        total: orderTotals.total,
        currency: 'BOB',
        payment_status: 'pending',
        payment_method: values.payment_method || null
      })
      .select()
      .single()

    if (orderError) {
      console.error('Error creating order:', orderError)
      // Attempt cleanup (soft fallback)
      if (designId) supabase.from('designs').delete().eq('id', designId)
      throw new Error('No se pudo crear el pedido principal.')
    }

    // 3. Crear el Order Item
    const { error: itemError } = await supabase
      .from('order_items')
      .insert({
        order_id: order.id,
        garment_id: values.garment_id,
        material_id: values.material_id,
        design_id: designId,
        size: values.size,
        color: values.color,
        quantity: values.quantity,
        unit_price: itemPricing.unitPriceFinal, // For backwards compatibility
        base_unit_price: itemPricing.baseUnitPrice,
        material_extra_price: itemPricing.materialExtraPrice,
        unit_price_before_discount: itemPricing.unitPriceBeforeDiscount,
        discount_rate: itemPricing.discountRate,
        discount_amount: itemPricing.discountAmount,
        line_subtotal: itemPricing.lineSubtotal,
        line_total: itemPricing.lineTotal
      })

    if (itemError) {
      console.error('Error creating order item:', itemError)
      // Attempt cleanup of order
      await supabase.from('orders').delete().eq('id', order.id)
      if (designId) await supabase.from('designs').delete().eq('id', designId)
      throw new Error('Error al registrar el detalle de la prenda. Pedido abortado.')
    }

    return order.id
  },

  /**
   * Obtiene los pedidos del cliente logueado
   */
  async getMyOrders(userId: string): Promise<Order[]> {
    const { data: customer } = await supabase.from('customers').select('id').eq('user_id', userId).limit(1).maybeSingle()
    if (!customer) return [] // No customer, no orders

    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        customer:customers(*)
      `)
      .eq('customer_id', customer.id)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data as Order[]
  },

  /**
   * Obtiene todos los pedidos (para admin/staff)
   */
  async getAllOrders(): Promise<Order[]> {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        customer:customers(*)
      `)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data as Order[]
  },

  /**
   * Obtiene un pedido por ID con sus items
   */
  async getOrderById(id: string) {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        customer:customers(*),
        items:order_items(
          *,
          garment:garments(*),
          material:materials(*),
          design:designs(*)
        ),
        history:order_status_history(*)
      `)
      .eq('id', id)
      .single()

    if (error) throw error
    return data
  },

  /**
   * Actualiza el estado de un pedido y registra el historial
   */
  async updateOrderStatus(orderId: string, oldStatus: string, newStatus: OrderStatus, userId: string, comment?: string): Promise<void> {
    const { error: updateError } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', orderId)

    if (updateError) throw updateError

    // Registrar historial
    await supabase.from('order_status_history').insert({
      order_id: orderId,
      previous_status: oldStatus,
      new_status: newStatus,
      changed_by: userId,
      comment: comment || null
    })
  },

  /**
   * Cancela un pedido (solo si está en draft o registered)
   */
  async cancelOrder(orderId: string, currentStatus: string, userId: string): Promise<void> {
    if (currentStatus !== 'draft' && currentStatus !== 'registered') {
      throw new Error('No se puede cancelar un pedido que ya está en proceso.')
    }
    await this.updateOrderStatus(orderId, currentStatus, 'cancelled', userId, 'Cancelado por el cliente')
  }
}
