import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Printer, Download } from 'lucide-react'
import { ordersService } from '../orders/ordersService'
import { billingService } from './billingService'
import { ReceiptTemplate } from './ReceiptTemplate'

export const ReceiptPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  
  const { data: order, isLoading: loadingOrder } = useQuery({
    queryKey: ['order', id],
    queryFn: () => ordersService.getOrderById(id!),
    enabled: !!id
  })

  const { data: settings, isLoading: loadingSettings } = useQuery({
    queryKey: ['billingSettings'],
    queryFn: billingService.getBillingSettings
  })

  const handlePrint = () => {
    window.print()
  }

  if (loadingOrder || loadingSettings) {
    return <div className="p-8 text-center">Cargando documento...</div>
  }

  if (!order || !settings) {
    return <div className="p-8 text-center text-red-500">Error al cargar el documento</div>
  }

  return (
    <div className="bg-gray-100 min-h-screen py-8 print:bg-white print:py-0 print:min-h-0">
      
      {/* Controls - Hidden when printing */}
      <div className="max-w-2xl mx-auto mb-6 flex justify-between items-center print:hidden px-4 sm:px-0">
        <Link 
          to={`/orders/${id}`} 
          className="inline-flex items-center px-4 py-2 bg-white border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 font-bold transition-colors shadow-sm"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Volver al pedido
        </Link>
        
        <div className="flex gap-3">
          <button 
            onClick={handlePrint}
            className="inline-flex items-center px-6 py-2 bg-brand-darkest text-white rounded-xl font-bold hover:bg-black transition-colors shadow-sm"
          >
            <Printer className="w-4 h-4 mr-2" />
            Imprimir
          </button>
        </div>
      </div>

      {/* Receipt Area */}
      <div className="shadow-2xl print:shadow-none mx-4 sm:mx-auto max-w-2xl">
        <ReceiptTemplate order={order} settings={settings} />
      </div>

      {/* Print styles */}
      <style>{`
        @media print {
          body {
            background-color: white !important;
          }
          #root {
            display: contents;
          }
          .sidebar, header, nav {
            display: none !important;
          }
          .printable-receipt {
            box-shadow: none !important;
            padding: 0 !important;
          }
        }
      `}</style>
    </div>
  )
}
