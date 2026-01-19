// lib/api-coupons.ts - API ESPECÍFICA PARA CUPONS (CORRIGIDA)
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://192.168.15.8:3001/api"

/* =======================
   TOKEN HELPER
======================= */
function getToken() {
  if (typeof window === "undefined") return null
  return localStorage.getItem("token") || sessionStorage.getItem("token")
}

/* =======================
   FETCH WRAPPER
======================= */
async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  const token = getToken()
  
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }

  try {
    console.log("🌐 [Coupons API] Fetching:", endpoint)
    
    const response = await fetch(`${API_URL}${endpoint}`, {
      headers,
      ...options,
    })

    if (!response.ok) {
      let message = `Erro ${response.status}: ${response.statusText}`
      try {
        const errorData = await response.json()
        message = errorData.message || errorData.error || message
      } catch {}
      
      console.error("❌ [Coupons API] Erro:", {
        endpoint,
        status: response.status,
        message
      })
      
      throw new Error(message)
    }

    const data = await response.json()
    console.log("✅ [Coupons API] Sucesso:", endpoint)
    return data
  } catch (error) {
    console.error("❌ [Coupons API] Erro de fetch:", error)
    throw error
  }
}

/* =======================
   TIPOS
======================= */
export type DiscountType = 'percentage' | 'fixed'

export interface CouponUsage {
  id: string
  discount_amount: number
  used_at: string
  user_id: string
  order_id: string
  clientes?: {
    nome: string
    email: string
  }
  pedidos?: {
    id: string
    total: number
    created_at: string
  }
}

export interface Coupon {
  id: string
  code: string
  discount_type: DiscountType
  discount_value: number
  min_order_value: number | null
  max_uses: number | null
  used_count: number
  expires_at: string | null
  active: boolean
  created_at: string
  updated_at: string
  coupon_usage?: CouponUsage[]
}

export interface CouponFormData {
  code: string
  discount_type: DiscountType
  discount_value: number
  min_order_value: string
  max_uses: string
  expires_at: string
  active?: boolean
}

export interface CouponStats {
  total_coupons: number
  active_coupons: number
  total_discount_given: number
  total_orders_with_coupons: number
  most_used_coupon: {
    code: string
    usage: number
    discount: number
  }
  by_type: {
    percentage: { count: number; total_discount: number }
    fixed: { count: number; total_discount: number }
  }
  recent_activity?: any[]
}

export interface CouponValidation {
  success: boolean
  valid: boolean
  message?: string
  data?: {
    coupon: {
      id: string
      code: string
      discount_type: DiscountType
      discount_value: number
      min_order_value: number | null
      expires_at: string | null
    }
    discount: number
    final_total: number
  }
}

/* =======================
   API DE CUPONS (CORRIGIDA PARA SEU BACKEND)
======================= */
export const couponsAPI = {
  // 📋 LISTAR TODOS OS CUPONS (ADMIN)
  getAll: async (filters?: {
    active?: 'true' | 'false'
    expired?: 'true' | 'false'
  }): Promise<Coupon[]> => {
    const query = new URLSearchParams()
    if (filters?.active) query.append('active', filters.active)
    if (filters?.expired) query.append('expired', filters.expired)
    
    const queryString = query.toString()
    const endpoint = `/coupons${queryString ? `?${queryString}` : ''}`
    
    const response = await fetchAPI(endpoint)
    
    // Formato do seu backend: { success: true, data: Coupon[] }
    if (response.success && Array.isArray(response.data)) {
      return response.data
    } 
    
    // Fallback para outros formatos
    if (Array.isArray(response)) {
      return response
    } else if (response && Array.isArray(response.coupons)) {
      return response.coupons
    }
    
    console.warn("⚠️ Formato inesperado da API de cupons:", response)
    return []
  },
  
  // 👀 BUSCAR CUPOM POR ID (ADMIN)
  getById: async (id: string): Promise<Coupon> => {
    // Esta rota não existe no seu backend, então precisamos filtrar
    const coupons = await couponsAPI.getAll()
    const coupon = coupons.find(c => c.id === id)
    
    if (!coupon) {
      throw new Error("Cupom não encontrado")
    }
    
    return coupon
  },
  
  // 👀 BUSCAR CUPOM POR CÓDIGO (ADMIN)
  getByCode: async (code: string): Promise<Coupon> => {
    // Esta rota não existe no seu backend, então usamos validação
    const validation = await couponsAPI.validate(code, 0) // valor 0 apenas para buscar
    if (validation.success && validation.data?.coupon) {
      return validation.data.coupon as any
    }
    throw new Error("Cupom não encontrado")
  },
  
  // ➕ CRIAR CUPOM (ADMIN)
  create: async (data: {
    code: string
    discount_type: DiscountType
    discount_value: number
    min_order_value?: number | null
    max_uses?: number | null
    expires_at?: string | null
    active?: boolean
  }): Promise<Coupon> => {
    const response = await fetchAPI("/coupons", {
      method: "POST",
      body: JSON.stringify(data),
    })
    
    // Formato do seu backend: { success: true, data: Coupon }
    if (response.success && response.data) {
      return response.data
    }
    
    return response.coupon || response
  },
  
  // ✏️ ATUALIZAR CUPOM (ADMIN)
  update: async (id: string, data: Partial<Coupon>): Promise<Coupon> => {
    const response = await fetchAPI(`/coupons/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    })
    
    // Formato do seu backend: { success: true, data: Coupon }
    if (response.success && response.data) {
      return response.data
    }
    
    return response.coupon || response
  },
  
  // 🔄 ATUALIZAR STATUS (ATIVAR/DESATIVAR) (ADMIN)
  toggleStatus: async (id: string, active: boolean): Promise<Coupon> => {
    // Usa a função update já que não tem rota específica
    return couponsAPI.update(id, { active })
  },
  
  // 🗑️ EXCLUIR CUPOM (ADMIN)
  delete: async (id: string, permanent: boolean = false): Promise<{ success: boolean; message: string }> => {
    const query = permanent ? '?permanent=true' : ''
    const response = await fetchAPI(`/coupons/${id}${query}`, { 
      method: "DELETE" 
    })
    
    // Formato do seu backend: { success: true, message: string }
    if (response.success) {
      return response
    }
    
    return { success: true, message: "Cupom deletado" }
  },
  
  // 📊 VALIDAR CUPOM (PÚBLICO/CLIENTE)
  validate: async (code: string, cart_total: number = 0): Promise<CouponValidation> => {
    try {
      const response = await fetchAPI(`/coupons/validate`, {
        method: "POST",
        body: JSON.stringify({ 
          code, 
          cart_total 
        }),
      })
      
      return response
    } catch (error: any) {
      // Se der erro 400, é porque o cupom é inválido
      if (error.message?.includes("400")) {
        return {
          success: false,
          valid: false,
          message: error.message
        }
      }
      throw error
    }
  },
  
  // 📈 ESTATÍSTICAS (ADMIN)
  getStats: async (): Promise<CouponStats> => {
    try {
      const response = await fetchAPI("/coupons/stats")
      
      // Formato do seu backend: { success: true, data: CouponStats }
      if (response.success && response.data) {
        return response.data
      }
      
      // Fallback: calcular manualmente
      const coupons = await couponsAPI.getAll()
      
      const stats: CouponStats = {
        total_coupons: coupons.length,
        active_coupons: coupons.filter(c => c.active && 
          (!c.expires_at || new Date(c.expires_at) >= new Date()) &&
          (!c.max_uses || c.used_count < c.max_uses)
        ).length,
        total_discount_given: coupons.reduce((sum, coupon) => {
          const usage = coupon.coupon_usage || []
          return sum + usage.reduce((s, u) => s + (u.discount_amount || 0), 0)
        }, 0),
        total_orders_with_coupons: coupons.reduce((sum, coupon) => 
          sum + (coupon.coupon_usage?.length || 0), 0),
        most_used_coupon: { code: '', usage: 0, discount: 0 },
        by_type: {
          percentage: { count: 0, total_discount: 0 },
          fixed: { count: 0, total_discount: 0 }
        }
      }
      
      // Encontrar cupom mais usado
      coupons.forEach(coupon => {
        const usage = coupon.coupon_usage || []
        const totalUsage = usage.length
        const totalDiscount = usage.reduce((sum, u) => sum + (u.discount_amount || 0), 0)
        
        if (totalUsage > stats.most_used_coupon.usage) {
          stats.most_used_coupon = {
            code: coupon.code,
            usage: totalUsage,
            discount: totalDiscount
          }
        }
        
        // Por tipo
        if (coupon.discount_type === 'percentage') {
          stats.by_type.percentage.count++
          stats.by_type.percentage.total_discount += totalDiscount
        } else {
          stats.by_type.fixed.count++
          stats.by_type.fixed.total_discount += totalDiscount
        }
      })
      
      return stats
    } catch (error) {
      console.error("Erro ao buscar estatísticas:", error)
      // Retorna objeto vazio
      return {
        total_coupons: 0,
        active_coupons: 0,
        total_discount_given: 0,
        total_orders_with_coupons: 0,
        most_used_coupon: { code: '', usage: 0, discount: 0 },
        by_type: {
          percentage: { count: 0, total_discount: 0 },
          fixed: { count: 0, total_discount: 0 }
        }
      }
    }
  },
  
  // 📊 CUPONS ATIVOS (PÚBLICO)
  getActiveCoupons: async (): Promise<Coupon[]> => {
    // Esta rota não existe no seu backend, então filtramos
    const coupons = await couponsAPI.getAll()
    return coupons.filter(coupon => 
      coupon.active && 
      (!coupon.expires_at || new Date(coupon.expires_at) >= new Date()) &&
      (!coupon.max_uses || coupon.used_count < coupon.max_uses)
    )
  },
  
  // 👤 MEUS CUPONS USADOS (CLIENTE)
  getMyCoupons: async (): Promise<any[]> => {
    try {
      const response = await fetchAPI("/orders/my-coupons")
      return response.data || response || []
    } catch (error) {
      console.error("Erro ao buscar meus cupons:", error)
      return []
    }
  }
}

/* =======================
   UTILITÁRIOS
======================= */
export const formatCouponCode = (code: string): string => {
  return code.toUpperCase().replace(/\s+/g, '')
}

export const calculateCouponDiscount = (coupon: Coupon, orderValue: number): number => {
  if (coupon.min_order_value && orderValue < coupon.min_order_value) {
    return 0
  }
  
  if (coupon.discount_type === 'percentage') {
    return (orderValue * coupon.discount_value) / 100
  } else {
    return Math.min(coupon.discount_value, orderValue) // Não pode desconto maior que valor
  }
}

export const getCouponStatus = (coupon: Coupon): { 
  label: string; 
  variant: "default" | "destructive" | "outline" | "secondary" | "success";
  color: string;
} => {
  if (!coupon.active) {
    return { 
      label: "Inativo", 
      variant: "destructive",
      color: "bg-red-100 text-red-800"
    }
  }
  
  if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
    return { 
      label: "Expirado", 
      variant: "secondary",
      color: "bg-gray-100 text-gray-800"
    }
  }
  
  if (coupon.max_uses && coupon.used_count >= coupon.max_uses) {
    return { 
      label: "Esgotado", 
      variant: "outline",
      color: "bg-orange-100 text-orange-800"
    }
  }
  
  return { 
    label: "Ativo", 
    variant: "success",
    color: "bg-green-100 text-green-800"
  }
}

export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value)
}

export const formatDate = (dateString: string | null, includeTime: boolean = false): string => {
  if (!dateString) return 'Sem data'
  try {
    const date = new Date(dateString)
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

export const formatDateInput = (dateString: string | null): string => {
  if (!dateString) return ''
  try {
    const date = new Date(dateString)
    return date.toISOString().split('T')[0]
  } catch {
    return ''
  }
}

export const calculateTotalDiscount = (coupon: Coupon): number => {
  return (coupon.coupon_usage || []).reduce((sum, usage) => sum + (usage.discount_amount || 0), 0)
}

export const getCouponDisplayValue = (coupon: Coupon): string => {
  if (coupon.discount_type === 'percentage') {
    return `${coupon.discount_value}% OFF`
  } else {
    return `${formatCurrency(coupon.discount_value)} OFF`
  }
}

export const getMinOrderDisplay = (coupon: Coupon): string => {
  if (!coupon.min_order_value) return 'Sem valor mínimo'
  return `Mínimo: ${formatCurrency(coupon.min_order_value)}`
}

export const getUsageDisplay = (coupon: Coupon): string => {
  if (!coupon.max_uses) return `Usado ${coupon.used_count} vezes`
  return `${coupon.used_count}/${coupon.max_uses} usos`
}

export const getExpiryDisplay = (coupon: Coupon): string => {
  if (!coupon.expires_at) return 'Sem expiração'
  
  const expiryDate = new Date(coupon.expires_at)
  const now = new Date()
  const diffDays = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  
  if (diffDays < 0) return 'Expirado'
  if (diffDays === 0) return 'Expira hoje'
  if (diffDays === 1) return 'Expira amanhã'
  return `Expira em ${diffDays} dias`
}

export const isCouponValid = (coupon: Coupon): boolean => {
  if (!coupon.active) return false
  if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) return false
  if (coupon.max_uses && coupon.used_count >= coupon.max_uses) return false
  return true
}

export default {
  couponsAPI,
  formatCouponCode,
  calculateCouponDiscount,
  getCouponStatus,
  formatCurrency,
  formatDate,
  formatDateInput,
  calculateTotalDiscount,
  getCouponDisplayValue,
  getMinOrderDisplay,
  getUsageDisplay,
  getExpiryDisplay,
  isCouponValid,
}