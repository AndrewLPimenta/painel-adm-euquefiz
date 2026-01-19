// lib/api-orders.ts - API OTIMIZADA PARA ADMIN
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://192.168.15.8:3001/api"


/* =======================
   TOKEN HELPER
======================= */
function getToken() {
  if (typeof window === "undefined") return null
  return localStorage.getItem("token") || sessionStorage.getItem("token")
}

/* =======================
   FETCH WRAPPER MELHORADO
======================= */
async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  const token = getToken()
  
  if (!token) {
    console.warn("⚠️ [Orders API] Nenhum token encontrado!")
    throw new Error("Usuário não autenticado")
  }
  
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
    ...options.headers,
  }

  try {
    console.log(`🌐 [Orders API] ${options.method || 'GET'} ${endpoint}`)
    
    const response = await fetch(`${API_URL}${endpoint}`, {
      headers,
      credentials: 'include', // Importante para CORS
      ...options,
    })

    console.log(`📊 [Orders API] Status: ${response.status} ${response.statusText}`)

    if (!response.ok) {
      const errorText = await response.text()
      let errorData
      
      try {
        errorData = JSON.parse(errorText)
      } catch {
        errorData = { error: errorText }
      }
      
      console.error("❌ [Orders API] Erro:", {
        endpoint,
        status: response.status,
        error: errorData.error || errorData.message || 'Erro desconhecido'
      })
      
      throw new Error(errorData.error || errorData.message || `Erro ${response.status}`)
    }

    const data = await response.json()
    console.log(`✅ [Orders API] Sucesso:`, data.success ? "✅" : "❌")
    return data
    
  } catch (error: any) {
    console.error("❌ [Orders API] Erro de fetch:", error.message)
    
    // Se for erro de autenticação, limpa token
    if (error.message.includes('401') || error.message.includes('Token') || error.message.includes('autenticado')) {
      localStorage.removeItem("token")
      sessionStorage.removeItem("token")
      console.warn("🔒 Token inválido, removido do storage")
    }
    
    throw error
  }
}

/* =======================
   TIPOS
======================= */

export type OrderStatus = 
  | 'pendente'
  | 'pago'
  | 'processando'
  | 'enviado'
  | 'entregue'
  | 'cancelado'

export interface OrderCliente {
  id: string
  nome: string
  email: string
  telefone?: string
  whatsapp?: string
}

export interface OrderItem {
  id: string
  quantidade: number
  preco_unitario: number
  produto_id: string
  subtotal?: number
  produto?: {
    id: string
    nome: string
    preco: number
    imagem_url?: string
  }
}

export interface EnderecoEntrega {
  logradouro: string
  numero: string
  complemento?: string
  bairro: string
  cidade: string
  estado: string
  cep: string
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
  endereco_entrega?: string | EnderecoEntrega
  observacoes?: string
  created_at: string
  updated_at: string
  data_entrega?: string
  pagamento_id?: string
  
  // Relacionamentos
  cliente?: OrderCliente
  itens?: OrderItem[]
  items?: OrderItem[]
  pedido_itens?: any[]
}

export interface OrdersResponse {
  success: boolean
  data?: Order[]
  orders?: Order[]
  error?: string
  message?: string
}

export interface OrderResponse {
  success: boolean
  data?: Order
  order?: Order
  error?: string
  message?: string
}

/* =======================
   API DE PEDIDOS - FOCO ADMIN
======================= */
export const ordersAPI = {
  // 📋 LISTAR TODOS OS PEDIDOS (ADMIN)
  getAll: async (params?: {
    status?: OrderStatus | 'all'
    page?: number
    limit?: number
    sort?: 'newest' | 'oldest'
  }): Promise<Order[]> => {
    try {
      const query = new URLSearchParams()
      
      if (params?.status && params.status !== 'all') {
        query.append('status', params.status)
      }
      
      if (params?.sort) {
        query.append('sort', params.sort === 'newest' ? 'desc' : 'asc')
      }
      
      const queryString = query.toString()
      const endpoint = queryString ? `/orders?${queryString}` : '/orders'
      
      console.log("👑 [Admin] Buscando todos os pedidos:", endpoint)
      
      const response = await fetchAPI(endpoint) as OrdersResponse
      
      // Verifica se a resposta foi bem-sucedida
      if (!response.success) {
        console.warn("⚠️ API retornou success: false", response.error)
        throw new Error(response.error || "Erro ao buscar pedidos")
      }
      
      // Extrai os dados no formato correto
      const orders = response.data || response.orders || []
      
      console.log(`✅ ${orders.length} pedidos carregados`)
      return orders.map(transformOrderData)
      
    } catch (error: any) {
      console.error("❌ Erro em ordersAPI.getAll:", error.message)
      
      // Se for erro 403 (não é admin), retorna array vazio
      if (error.message.includes('403') || error.message.includes('admin') || error.message.includes('Acesso negado')) {
        console.warn("⚠️ Usuário não tem permissão de admin")
        return []
      }
      
      // Se for erro 401 (não autenticado), relança o erro
      if (error.message.includes('401') || error.message.includes('autenticado')) {
        throw error
      }
      
      // Para outros erros, retorna array vazio
      return []
    }
  },

  // 👀 BUSCAR PEDIDO ESPECÍFICO (ADMIN)
  getById: async (id: string): Promise<Order> => {
    try {
      const response = await fetchAPI(`/orders/${id}`) as OrderResponse
      
      if (!response.success) {
        throw new Error(response.error || "Pedido não encontrado")
      }
      
      const orderData = response.data || response.order
      
      if (!orderData) {
        throw new Error("Pedido não encontrado")
      }
      
      return transformOrderData(orderData)
      
    } catch (error: any) {
      console.error(`❌ Erro ao buscar pedido ${id}:`, error.message)
      throw error
    }
  },

  // 📊 PEDIDOS POR STATUS (ADMIN)
  getByStatus: async (status: OrderStatus): Promise<Order[]> => {
    try {
      const response = await fetchAPI(`/orders/status/${status}`) as OrdersResponse
      
      if (!response.success) {
        throw new Error(response.error || "Erro ao buscar pedidos por status")
      }
      
      const orders = response.data || response.orders || []
      return orders.map(transformOrderData)
      
    } catch (error: any) {
      console.error(`❌ Erro ao buscar pedidos status ${status}:`, error.message)
      
      // Se não for admin, retorna array vazio
      if (error.message.includes('403') || error.message.includes('admin')) {
        console.warn(`⚠️ Não autorizado para status ${status}`)
        return []
      }
      
      throw error
    }
  },

  // 🔄 ATUALIZAR STATUS DO PEDIDO (ADMIN)
  updateStatus: async (id: string, status: OrderStatus): Promise<Order> => {
    try {
      const response = await fetchAPI(`/orders/${id}/status`, {
        method: "PUT",
        body: JSON.stringify({ status })
      }) as OrderResponse
      
      if (!response.success) {
        throw new Error(response.error || "Erro ao atualizar status")
      }
      
      const orderData = response.data || response.order
      
      if (!orderData) {
        throw new Error("Pedido não encontrado após atualização")
      }
      
      return transformOrderData(orderData)
      
    } catch (error: any) {
      console.error(`❌ Erro ao atualizar status do pedido ${id}:`, error.message)
      throw error
    }
  },

  // 🗑️ EXCLUIR PEDIDO (ADMIN)
  delete: async (id: string): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await fetchAPI(`/orders/${id}`, {
        method: "DELETE"
      })
      
      return {
        success: response.success || false,
        message: response.message || "Pedido excluído com sucesso"
      }
      
    } catch (error: any) {
      console.error(`❌ Erro ao excluir pedido ${id}:`, error.message)
      throw error
    }
  },

  // 📈 ESTATÍSTICAS (ADMIN)
  getStats: async (): Promise<any> => {
    try {
      const response = await fetchAPI("/orders/stats")
      
      if (response.success && response.data) {
        return response.data
      }
      
      // Fallback: calcular manualmente se a rota não existir
      const orders = await ordersAPI.getAll()
      return calculateOrderStats(orders)
      
    } catch (error: any) {
      console.error("❌ Erro ao buscar estatísticas:", error.message)
      
      // Se não for admin, retorna estatísticas vazias
      if (error.message.includes('403') || error.message.includes('admin')) {
        return {
          total: 0,
          totalValue: 0,
          totalDiscount: 0,
          byStatus: {},
          pending: 0,
          completed: 0,
          average: 0
        }
      }
      
      // Para outros erros, também retorna vazio
      return {
        total: 0,
        totalValue: 0,
        totalDiscount: 0,
        byStatus: {},
        pending: 0,
        completed: 0,
        average: 0
      }
    }
  },

  // 🎫 VALIDAR CUPOM (para uso futuro)
  validateCoupon: async (couponCode: string, cartTotal: number = 0): Promise<any> => {
    try {
      const response = await fetchAPI("/orders/validate-coupon", {
        method: "POST",
        body: JSON.stringify({ 
          code: couponCode, 
          cart_total: cartTotal 
        })
      })
      
      return response
      
    } catch (error: any) {
      console.error("❌ Erro ao validar cupom:", error.message)
      return {
        success: false,
        valid: false,
        error: error.message
      }
    }
  },

  // 🔍 TESTAR CONEXÃO (para debug)
  testConnection: async (): Promise<{
    isAuthenticated: boolean
    isAdmin: boolean
    canAccessOrders: boolean
    error?: string
  }> => {
    try {
      const token = getToken()
      
      if (!token) {
        return {
          isAuthenticated: false,
          isAdmin: false,
          canAccessOrders: false,
          error: "Nenhum token encontrado"
        }
      }
      
      // Tenta acessar uma rota admin
      const orders = await ordersAPI.getAll()
      
      return {
        isAuthenticated: true,
        isAdmin: orders.length >= 0, // Se conseguiu retornar (mesmo vazio), é admin
        canAccessOrders: true
      }
      
    } catch (error: any) {
      return {
        isAuthenticated: false,
        isAdmin: false,
        canAccessOrders: false,
        error: error.message
      }
    }
  }
}

/* =======================
   UTILITÁRIOS
======================= */

// Formatar moeda
export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value || 0)
}

// Formatar data
export const formatDate = (dateString: string, includeTime: boolean = false): string => {
  if (!dateString) return '-'
  
  try {
    const date = new Date(dateString)
    
    if (isNaN(date.getTime())) {
      return dateString
    }
    
    if (includeTime) {
      return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    }
    
    return date.toLocaleDateString('pt-BR')
    
  } catch {
    return dateString
  }
}

// Variantes de badge para status
export const getStatusBadgeVariant = (status: OrderStatus | string): 
  "default" | "destructive" | "outline" | "secondary" | "success" => {
  
  const statusLower = status?.toLowerCase() || ''
  
  switch(statusLower) {
    case 'pendente': return 'secondary'
    case 'pago': return 'default'
    case 'processando': return 'outline'
    case 'enviado': return 'default'
    case 'entregue': return 'success'
    case 'cancelado': return 'destructive'
    default: return 'outline'
  }
}

// Cor para status
export const getStatusColor = (status: OrderStatus | string): string => {
  const statusLower = status?.toLowerCase() || ''
  
  switch(statusLower) {
    case 'pendente': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
    case 'pago': return 'bg-blue-100 text-blue-800 border-blue-200'
    case 'processando': return 'bg-purple-100 text-purple-800 border-purple-200'
    case 'enviado': return 'bg-indigo-100 text-indigo-800 border-indigo-200'
    case 'entregue': return 'bg-green-100 text-green-800 border-green-200'
    case 'cancelado': return 'bg-red-100 text-red-800 border-red-200'
    default: return 'bg-gray-100 text-gray-800 border-gray-200'
  }
}

// Texto para status
export const getStatusText = (status: OrderStatus | string): string => {
  const statusLower = status?.toLowerCase() || ''
  
  switch(statusLower) {
    case 'pendente': return 'Pendente'
    case 'pago': return 'Pago'
    case 'processando': return 'Processando'
    case 'enviado': return 'Enviado'
    case 'entregue': return 'Entregue'
    case 'cancelado': return 'Cancelado'
    default: return status
  }
}

// Calcular estatísticas
export const calculateOrderStats = (orders: Order[]): {
  total: number
  totalValue: number
  totalDiscount: number
  byStatus: Record<string, number>
  pending: number
  completed: number
  average: number
} => {
  const total = orders.length
  const totalValue = orders.reduce((sum, order) => sum + (order.total || 0), 0)
  const totalDiscount = orders.reduce((sum, order) => sum + (order.desconto || 0), 0)
  
  const byStatus = orders.reduce((acc, order) => {
    const status = order.status || 'desconhecido'
    acc[status] = (acc[status] || 0) + 1
    return acc
  }, {} as Record<string, number>)
  
  return {
    total,
    totalValue,
    totalDiscount,
    byStatus,
    pending: orders.filter(o => o.status === 'pendente').length,
    completed: orders.filter(o => o.status === 'entregue').length,
    average: total > 0 ? totalValue / total : 0
  }
}

// Transformar dados da API para formato padrão
export const transformOrderData = (order: any): Order => {
  // Normaliza endereço
  let enderecoEntrega
  if (typeof order.endereco_entrega === 'string') {
    try {
      enderecoEntrega = JSON.parse(order.endereco_entrega)
    } catch {
      enderecoEntrega = order.endereco_entrega
    }
  } else {
    enderecoEntrega = order.endereco_entrega
  }
  
  // Normaliza itens
  const items = order.itens || order.items || order.pedido_itens || []
  const normalizedItems = items.map((item: any) => ({
    id: item.id,
    quantidade: item.quantidade || 1,
    preco_unitario: parseFloat(item.preco || item.preco_unitario || 0),
    produto_id: item.produto_id,
    subtotal: parseFloat(item.subtotal || (item.quantidade * (item.preco || item.preco_unitario || 0))),
    produto: item.produto || item.produtos || undefined
  }))
  
  return {
    id: order.id,
    user_id: order.user_id,
    status: order.status,
    total: parseFloat(order.total || 0),
    subtotal: parseFloat(order.subtotal || 0),
    frete: parseFloat(order.frete || 0),
    desconto: parseFloat(order.desconto || 0),
    metodo_pagamento: order.metodo_pagamento,
    endereco_entrega: enderecoEntrega,
    observacoes: order.observacoes,
    created_at: order.created_at,
    updated_at: order.updated_at,
    data_entrega: order.data_entrega,
    pagamento_id: order.pagamento_id,
    cliente: order.cliente || order.clientes,
    itens: normalizedItems,
    items: normalizedItems // Mantém compatibilidade
  }
}

// Função auxiliar para debug
export const debugOrdersAPI = async () => {
  console.group("🔍 Debug Orders API")
  
  const token = getToken()
  console.log("Token presente:", !!token)
  
  try {
    // Teste de conexão
    const test = await ordersAPI.testConnection()
    console.log("Teste conexão:", test)
    
    // Buscar pedidos
    const orders = await ordersAPI.getAll()
    console.log(`Pedidos carregados: ${orders.length}`)
    
    // Estatísticas
    const stats = await ordersAPI.getStats()
    console.log("Estatísticas:", stats)
    
    console.groupEnd()
    
    return { test, orders, stats }
    
  } catch (error: any) {
    console.error("Erro no debug:", error.message)
    console.groupEnd()
    throw error
  }
}

export default {
  ordersAPI,
  formatCurrency,
  formatDate,
  getStatusBadgeVariant,
  getStatusColor,
  getStatusText,
  calculateOrderStats,
  transformOrderData,
  debugOrdersAPI
}