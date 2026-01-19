// lib/api-clients.ts - VERSÃO FINAL CORRIGIDA
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://192.168.15.8:3001/api"


/* =======================
   TOKEN HELPER
======================= */
function getToken() {
  if (typeof window === "undefined") return null
  return localStorage.getItem("token") || sessionStorage.getItem("token")
}

/* =======================
   FETCH WRAPPER COM MELHOR TRATAMENTO DE ERROS
======================= */
async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  const token = getToken()

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
      ...options,
    })

    if (!response.ok) {
      let message = `Erro ${response.status}: ${response.statusText}`
      let errorData = null
      
      try {
        errorData = await response.json()
        message = errorData.message || errorData.error || message
      } catch {}
      
      // Log detalhado para debugging
      console.error("❌ Erro na API:", {
        endpoint,
        status: response.status,
        statusText: response.statusText,
        error: errorData,
        token: token ? "Presente" : "Ausente"
      })
      
      const error = new Error(message)
      throw error
    }

    return response.json()
  } catch (error) {
    console.error("❌ Erro de fetch:", error)
    throw error
  }
}

/* =======================
   ADMIN - CLIENTES (DADOS BÁSICOS)
======================= */
export const adminClientesAPI = {
  // GET - Listar clientes (apenas dados básicos)
  getAll: (params?: {
    page?: number
    limit?: number
    search?: string
    sort?: 'newest' | 'oldest' | 'name'
  }) => {
    const query = new URLSearchParams()
    if (params?.page) query.append('page', params.page.toString())
    if (params?.limit) query.append('limit', params.limit.toString())
    if (params?.search) query.append('search', params.search)
    if (params?.sort) query.append('sort', params.sort)
    
    const queryString = query.toString()
    return fetchAPI(`/clients${queryString ? `?${queryString}` : ''}`)
  },

  // GET - Buscar clientes
  search: (term: string) =>
    fetchAPI(`/clients/search?q=${encodeURIComponent(term)}`),

  // GET - Cliente por ID
  getById: (id: string) =>
    fetchAPI(`/clients/${id}`),

  // DELETE - Excluir cliente
  delete: (id: string) =>
    fetchAPI(`/clients/${id}`, { method: "DELETE" }),

  // PUT - Atualizar cliente
  update: (id: string, data: Partial<Cliente>) =>
    fetchAPI(`/clients/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
}

/* =======================
   ADMIN - PEDIDOS
======================= */
export const adminPedidosAPI = {
  // GET - Todos os pedidos
  getAll: () => fetchAPI("/orders"),
  
  // GET - Pedidos por cliente
  getByCliente: (clienteId: string) =>
    fetchAPI(`/orders/cliente/${clienteId}`),
    
  // GET - Pedidos por status
  getByStatus: (status: OrderStatus) => 
    fetchAPI(`/orders/status/${status}`),
    
  // PUT - Atualizar status
  updateStatus: (id: string, status: OrderStatus) =>
    fetchAPI(`/orders/${id}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    }),
}

/* =======================
   CLIENTES (CLIENT SIDE)
======================= */
export const clientesAPI = {
  register: (data: any) =>
    fetchAPI("/clients/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  login: (data: { email: string; password: string }) =>
    fetchAPI("/clients/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  getProfile: () => fetchAPI("/clients/profile"),

  updateProfile: (data: Partial<Cliente>) =>
    fetchAPI("/clients/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  getMyOrders: () => fetchAPI("/orders/my"),
}

/* =======================
   TIPOS BASEADOS NA ESTRUTURA REAL
======================= */

// Cliente (baseado na sua tabela clientes)
export interface Cliente {
  id: string
  nome: string
  email: string
  sexo?: string
  whatsapp?: string
  endereco?: string
  created_at: string
  updated_at: string
  // Campos que NÃO existem (remova do frontend):
  // ativo?: boolean
  // email_verificado?: boolean
  // data_nascimento?: string
  // cpf?: string
}

// Pedido (baseado na sua tabela pedidos)
export type OrderStatus = 'pendente' | 'pago' | 'cancelado' | 'enviado'

export interface Pedido {
  id: string
  user_id: string
  status: OrderStatus
  created_at: string
  updated_at: string
  endereco_entrega?: string
  metodo_pagamento?: string
  observacoes?: string
  subtotal: number
  frete: number
  total: number
}

// Cliente com pedidos (para a tabela admin)
export interface ClienteComPedidos extends Cliente {
  pedidos_count?: number
  total_gasto?: number
  ultimo_pedido?: string
}

/* =======================
   UTILITÁRIOS PARA A TABELA
======================= */

// Formatar cliente para tabela (SEM coluna ativo)
export const formatClienteForTable = (cliente: ClienteComPedidos) => ({
  id: cliente.id,
  nome: cliente.nome,
  email: cliente.email,
  whatsapp: cliente.whatsapp || '-',
  sexo: formatSexo(cliente.sexo),
  // Status baseado em atividade (não coluna ativo)
  pedidos: cliente.pedidos_count || 0,
  total_gasto: formatCurrency(cliente.total_gasto || 0),
  cadastrado: formatDate(cliente.created_at),
  ultimo_pedido: cliente.ultimo_pedido ? formatDate(cliente.ultimo_pedido) : 'Nenhum'
})

// Determina status baseado em atividade (pedidos recentes)
// const getStatusAtividade = (cliente: ClienteComPedidos): string => {
//   if (cliente.pedidos_count && cliente.pedidos_count > 0) {
//     return 'Ativo'
//   }
  
//   // Se cadastrou há mais de 30 dias e não fez pedidos
//   const cadastro = new Date(cliente.created_at)
//   const hoje = new Date()
//   const diffDias = Math.floor((hoje.getTime() - cadastro.getTime()) / (1000 * 60 * 60 * 24))
  
//   if (diffDias > 30) {
//     return 'Inativo'
//   }
  
//   return 'Novo'
// }

export const formatSexo = (sexo?: string) => {
  if (!sexo) return 'Não informado'
  switch (sexo.toUpperCase()) {
    case 'M': return 'Masculino'
    case 'F': return 'Feminino'
    case 'O': return 'Outro'
    default: return sexo
  }
}

export const formatDate = (dateString: string) => {
  if (!dateString) return '-'
  try {
    return new Date(dateString).toLocaleDateString('pt-BR')
  } catch {
    return dateString
  }
}

export const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value)
}

/* =======================
   FUNÇÕES DE AGRUPAMENTO
======================= */

// Busca clientes com estatísticas de pedidos
export const getClientesComEstatisticas = async () => {
  try {
    // 1. Busca clientes
    const clientesData = await adminClientesAPI.getAll()
    const clientes = clientesData.data || clientesData
    
    // 2. Para cada cliente, busca pedidos
    const clientesComStats = await Promise.all(
      clientes.map(async (cliente: Cliente) => {
        try {
          const pedidosResponse = await fetch(`${API_URL}/orders/cliente/${cliente.id}`, {
            headers: {
              "Authorization": `Bearer ${getToken()}`
            }
          })
          
          if (pedidosResponse.ok) {
            const pedidosData = await pedidosResponse.json()
            const pedidos = pedidosData.data || []
            
            // Calcula apenas pedidos com status "pago" ou "enviado" para total gasto
            const pedidosPagosEnviados = pedidos.filter((p: Pedido) => 
              p.status === 'pago' || p.status === 'enviado'
            )
            
            const totalGasto = pedidosPagosEnviados.reduce(
              (sum: number, pedido: Pedido) => sum + pedido.total, 0
            )
            
            return {
              ...cliente,
              pedidos_count: pedidos.length,
              total_gasto: totalGasto,
              ultimo_pedido: pedidos[0]?.created_at || null
            }
          }
        } catch (error) {
          console.warn(`Não foi possível buscar pedidos do cliente ${cliente.id}:`, error)
        }
        
        // Fallback
        return {
          ...cliente,
          pedidos_count: 0,
          total_gasto: 0,
          ultimo_pedido: null
        }
      })
    )
    
    return clientesComStats
    
  } catch (error) {
    console.error("Erro ao buscar clientes com estatísticas:", error)
    throw error
  }
}

// Export default
export default {
  adminClientesAPI,
  adminPedidosAPI,
  clientesAPI,
  getClientesComEstatisticas,
  formatClienteForTable
}