// lib/api-orders.ts - VERSÃO COMPLETA
/* ======================================================
   CONFIG
====================================================== */
const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api"

function getToken() {
  if (typeof window === "undefined") return null
  return localStorage.getItem("token") || sessionStorage.getItem("token")
}

async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  const token = getToken()

  const response = await fetch(`${API_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  })

  if (!response.ok) {
    let message = `Erro ${response.status}`
    try {
      const data = await response.json()
      message = data.message || data.error || message
    } catch {}
    throw new Error(message)
  }

  return response.json()
}

/* ======================================================
   TIPOS
====================================================== */
export type OrderStatus =
  | "pendente"
  | "pago"
  | "processando"
  | "enviado"
  | "entregue"
  | "cancelado"

export interface EnderecoEntrega {
  nome?: string
  cep: string
  rua: string
  numero: string
  complemento?: string
  bairro: string
  cidade: string
  estado: string
}

export interface OrderCliente {
  id: string
  nome: string
  email: string
  whatsapp?: string
  telefone?: string
}

export interface OrderItem {
  id: string
  quantidade: number
  preco: number
  preco_unitario?: number
  produto_id: string
  subtotal?: number
  produto?: {
    id: string
    nome: string
    preco: number
    slug?: string
    produto_midias?: Array<{
      url: string
      tipo: string
    }>
  }
}

export interface Order {
  id: string
  user_id: string
  status: OrderStatus
  total: number
  subtotal: number
  frete: number
  desconto: number
  metodo_pagamento?: string
  endereco_entrega?: string | EnderecoEntrega | null
  endereco_entrega_cliente?: EnderecoEntrega | null
  observacoes?: string
  created_at: string
  updated_at: string
  data_entrega?: string
  pagamento_id?: string
  payment_id?: string
  payment_status?: string
  mercado_pago_preference_id?: string
  payment_method_details?: any
  cliente?: OrderCliente
  itens?: OrderItem[]
  pedido_itens?: OrderItem[]
  order_status_history?: Array<{
    status: OrderStatus
    changed_by: string
    notas?: string
    created_at: string
  }>
}

/* ======================================================
   UTILITÁRIOS
====================================================== */
export const formatCurrency = (value: number) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value || 0)

export const formatDate = (date: string, time = false) => {
  if (!date) return "-"
  const d = new Date(date)
  return d.toLocaleDateString("pt-BR", time
    ? { 
        day: "2-digit", 
        month: "2-digit", 
        year: "numeric", 
        hour: "2-digit", 
        minute: "2-digit" 
      }
    : { day: "2-digit", month: "2-digit", year: "numeric" }
  )
}

export const getStatusText = (status: OrderStatus) =>
  ({
    pendente: "Pendente",
    pago: "Pago",
    processando: "Processando",
    enviado: "Enviado",
    entregue: "Entregue",
    cancelado: "Cancelado",
  }[status])

export const getNextStatus = (currentStatus: OrderStatus): OrderStatus | null => {
  const flow: Record<OrderStatus, OrderStatus | null> = {
    pendente: "pago",
    pago: "processando",
    processando: "enviado",
    enviado: "entregue",
    entregue: null,
    cancelado: null,
  }
  return flow[currentStatus]
}

export const getStatusBadgeVariant = (
  status: OrderStatus | string
): "default" | "destructive" | "outline" | "secondary" | "success" => {
  const statusLower = status?.toLowerCase() || ""

  switch (statusLower) {
    case "pendente":
      return "secondary"
    case "pago":
      return "default"
    case "processando":
      return "outline"
    case "enviado":
      return "default"
    case "entregue":
      return "success"
    case "cancelado":
      return "destructive"
    default:
      return "outline"
  }
}

export const parseEnderecoEntrega = (
  endereco: string | EnderecoEntrega | null | undefined
): EnderecoEntrega | null => {
  if (!endereco) return null

  // Se já é um objeto válido
  if (typeof endereco === "object" && endereco !== null) {
    return endereco
  }

  // Se é string, tentar parsear JSON
  if (typeof endereco === "string") {
    try {
      return JSON.parse(endereco)
    } catch {
      // Se falhar, tratar como string simples
      return {
        rua: endereco,
        numero: "",
        bairro: "",
        cidade: "",
        estado: "",
        cep: "",
      }
    }
  }

  return null
}

export const normalizeOrder = (order: Order): Order => ({
  ...order,
  endereco_entrega_cliente: parseEnderecoEntrega(
    order.endereco_entrega_cliente || order.endereco_entrega
  ),
  // Garantir que preco_unitário exista
  itens: order.itens?.map(item => ({
    ...item,
    preco_unitario: item.preco_unitario || item.preco,
    subtotal: item.subtotal || (item.quantidade * (item.preco_unitario || item.preco))
  })),
  pedido_itens: order.pedido_itens?.map(item => ({
    ...item,
    preco_unitario: item.preco_unitario || item.preco,
    subtotal: item.subtotal || (item.quantidade * (item.preco_unitario || item.preco))
  }))
})

const normalizeOrders = (orders: Order[] = []) =>
  orders.map(normalizeOrder)

/* ======================================================
   API — CLIENTE
====================================================== */
export const ordersAPI = {
  getMyOrders: async (): Promise<Order[]> => {
    const res = await fetchAPI("/orders/my")
    if (!res.success) return []
    return normalizeOrders(res.data)
  },

  getMyOrderById: async (id: string): Promise<Order | null> => {
    const res = await fetchAPI(`/orders/${id}`)
    if (!res.success || !res.data) return null
    return normalizeOrder(res.data)
  },

  createOrder: async (payload: {
    itens: { produto_id: string; quantidade: number }[]
    endereco_entrega_cliente: EnderecoEntrega
    metodo_pagamento?: string
    observacoes?: string
    cupom_codigo?: string
  }): Promise<Order> => {
    const res = await fetchAPI("/orders", {
      method: "POST",
      body: JSON.stringify(payload),
    })

    if (!res.success || !res.data) {
      throw new Error("Erro ao criar pedido")
    }

    return normalizeOrder(res.data)
  },

  createMercadoPagoPayment: async (
    orderId: string,
    returnUrl?: string
  ): Promise<{
    preference_id: string
    init_point: string
    order_id: string
    total: number
  }> => {
    const res = await fetchAPI(`/orders/${orderId}/create-payment`, {
      method: "POST",
      body: JSON.stringify({ return_url: returnUrl }),
    })
    return res.data
  },

  getPaymentStatus: async (orderId: string) => {
    const res = await fetchAPI(`/orders/${orderId}/payment-status`)
    return res.data
  },

  applyCouponToOrder: async (orderId: string, couponCode: string) => {
    const res = await fetchAPI(`/orders/${orderId}/apply-coupon`, {
      method: "POST",
      body: JSON.stringify({ coupon_code: couponCode }),
    })
    return res.data
  },

  removeCouponFromOrder: async (orderId: string) => {
    const res = await fetchAPI(`/orders/${orderId}/remove-coupon`, {
      method: "DELETE",
    })
    return res.data
  },

  validateCoupon: async (couponCode: string, subtotal?: number) => {
    const res = await fetchAPI("/orders/validate-coupon", {
      method: "POST",
      body: JSON.stringify({ coupon_code: couponCode, subtotal }),
    })
    return res.data
  },
}

/* ======================================================
   API — ADMIN
====================================================== */
export const ordersAdminAPI = {
  // Busca todos os pedidos com filtros opcionais
  getAll: async (filters?: {
    status?: string
    date_from?: string
    date_to?: string
    min_amount?: string
    max_amount?: string
    payment_method?: string
    sort?: 'newest' | 'oldest' | 'highest' | 'lowest'
    q?: string
  }): Promise<Order[]> => {
    const params = new URLSearchParams()
    
    if (filters?.status) params.append('status', filters.status)
    if (filters?.date_from) params.append('date_from', filters.date_from)
    if (filters?.date_to) params.append('date_to', filters.date_to)
    if (filters?.min_amount) params.append('min_amount', filters.min_amount)
    if (filters?.max_amount) params.append('max_amount', filters.max_amount)
    if (filters?.payment_method) params.append('payment_method', filters.payment_method)
    if (filters?.q) params.append('q', filters.q)
    
    const endpoint = filters?.q || filters?.date_from || filters?.min_amount 
      ? `/orders/search?${params.toString()}`
      : '/orders'
    
    const res = await fetchAPI(endpoint)
    if (!res.success) return []
    return normalizeOrders(res.data.orders || res.data)
  },

  getById: async (id: string): Promise<Order> => {
    const res = await fetchAPI(`/orders/${id}`)
    if (!res.success || !res.data) {
      throw new Error("Pedido não encontrado")
    }
    return normalizeOrder(res.data)
  },

  updateStatus: async (id: string, status: OrderStatus): Promise<Order> => {
    const res = await fetchAPI(`/orders/${id}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    })

    if (!res.success || !res.data) {
      throw new Error("Erro ao atualizar status")
    }

    return normalizeOrder(res.data)
  },

  delete: async (id: string) => {
    const res = await fetchAPI(`/orders/${id}`, { method: "DELETE" })
    return res
  },

  getStats: async () => {
    const res = await fetchAPI("/orders/stats")
    return res.data
  },

  getAdvancedStats: async (period?: string) => {
    const endpoint = period 
      ? `/orders/advanced-stats?period=${period}`
      : '/orders/advanced-stats'
    
    const res = await fetchAPI(endpoint)
    return res.data
  },

  bulkUpdateStatus: async (orderIds: string[], newStatus: OrderStatus) => {
    const res = await fetchAPI("/orders/bulk-update", {
      method: "POST",
      body: JSON.stringify({ 
        order_ids: orderIds, 
        status: newStatus,
        notas: `Status atualizado em massa para ${getStatusText(newStatus)}`
      }),
    })
    return res
  },

  exportOrders: async (params?: {
    format: 'csv' | 'json'
    status?: string
    date_from?: string
    date_to?: string
  }) => {
    const queryParams = new URLSearchParams(params as any).toString()
    const endpoint = `/orders/export?${queryParams}`
    
    const token = getToken()
    const response = await fetch(`${API_URL}${endpoint}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })

    if (!response.ok) {
      throw new Error('Falha ao exportar pedidos')
    }

    return response
  },

  refundPayment: async (orderId: string, reason?: string) => {
    const res = await fetchAPI(`/orders/${orderId}/refund`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    })
    return res
  },
}

/* ======================================================
   FUNÇÕES AUXILIARES PARA UI
====================================================== */
export const getStatusColor = (status: OrderStatus): string => {
  switch(status) {
    case 'pendente': return 'bg-amber-100 text-amber-800'
    case 'pago': return 'bg-blue-100 text-blue-800'
    case 'processando': return 'bg-indigo-100 text-indigo-800'
    case 'enviado': return 'bg-purple-100 text-purple-800'
    case 'entregue': return 'bg-green-100 text-green-800'
    case 'cancelado': return 'bg-red-100 text-red-800'
    default: return 'bg-gray-100 text-gray-800'
  }
}

export const getStatusIcon = (status: OrderStatus) => {
  const icons = {
    pendente: '⏳',
    pago: '💳',
    processando: '🔄',
    enviado: '🚚',
    entregue: '📦',
    cancelado: '❌'
  }
  return icons[status] || '📋'
}

export const calculateOrderAge = (createdAt: string): string => {
  const created = new Date(createdAt)
  const now = new Date()
  const diffMs = now.getTime() - created.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffMinutes = Math.floor(diffMs / (1000 * 60))

  if (diffDays > 0) return `${diffDays} dia${diffDays > 1 ? 's' : ''}`
  if (diffHours > 0) return `${diffHours} hora${diffHours > 1 ? 's' : ''}`
  return `${diffMinutes} minuto${diffMinutes > 1 ? 's' : ''}`
}

export const getPaymentMethodIcon = (method?: string): string => {
  if (!method) return '💳'
  
  const icons: Record<string, string> = {
    pix: '🏦',
    cartao_credito: '💳',
    cartao_debito: '💳',
    boleto: '📄',
    dinheiro: '💵'
  }
  
  return icons[method] || '💳'
}

export default {
  ordersAPI,
  ordersAdminAPI,
  parseEnderecoEntrega,
  normalizeOrder,
  formatCurrency,
  formatDate,
  getStatusText,
  getNextStatus,
  getStatusBadgeVariant,
  getStatusColor,
  getStatusIcon,
  calculateOrderAge,
  getPaymentMethodIcon
}