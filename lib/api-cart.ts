// lib/api-cart.ts - APENAS FUNCIONALIDADES DO CARRINHO
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://192.168.15.8:3001/api"


// Reutilize a mesma função de token do seu arquivo existente
function getToken() {
  if (typeof window === "undefined") return null
  return localStorage.getItem("token") || sessionStorage.getItem("token")
}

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
      try {
        const errorData = await response.json()
        message = errorData.message || errorData.error || message
      } catch {}
      throw new Error(message)
    }

    return response.json()
  } catch (error) {
    console.error("❌ Erro de fetch no carrinho:", error)
    throw error
  }
}

/* =======================
   TIPOS PARA CARRINHO
======================= */
export interface CartItemProduto {
  id: string
  nome: string
  preco: number
  descricao?: string
  produto_midias?: Array<{
    url: string
    tipo: string
  }>
}

export interface CartItem {
  id: string
  quantidade: number
  created_at: string
  produto_id: string
  produtos?: CartItemProduto
}

export interface CartResponse {
  success: boolean
  cart: CartItem[]
  user_id?: string
  count?: number
}

/* =======================
   API DO CARRINHO
======================= */
export const cartAPI = {
  // 👑 ADMIN: Carrinho de qualquer usuário
  getUserCart: (userId: string): Promise<CartResponse> => 
    fetchAPI(`/cart/admin/${userId}`),
    
  // 👑 ADMIN: Limpar carrinho de usuário específico
  clearUserCart: (userId: string) =>
    fetchAPI(`/cart/admin/${userId}/clear`, { method: "DELETE" }),
}

/* =======================
   UTILITÁRIOS PARA CARRINHO
======================= */
// Calcular total do carrinho
export const calculateCartTotal = (cart: CartItem[]): number => {
  return cart.reduce((total, item) => {
    const preco = item.produtos?.preco || 0
    const quantidade = item.quantidade || 1
    return total + (preco * quantidade)
  }, 0)
}

// Calcular quantidade total de itens
export const calculateCartItems = (cart: CartItem[]): number => {
  return cart.reduce((total, item) => total + (item.quantidade || 1), 0)
}

// Formatar moeda (reutilizando do seu arquivo)
export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value)
}

export default {
  cartAPI,
  calculateCartTotal,
  calculateCartItems,
  formatCurrency,
}