// lib/api-cart.ts - CORRIGIDO COM OS NOVOS ENDPOINTS
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://192.168.1.102:3001/api"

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

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      headers,
      ...options,
    })

    if (!response.ok) {
      let message = `Erro ${response.status}: ${response.statusText}`
      try {
        const error = await response.json()
        message = error.message || error.error || error.details || message
      } catch {}
      throw new Error(message)
    }

    return response.json()
  } catch (error: any) {
    console.error(`❌ Erro na API (${endpoint}):`, error)
    throw error
  }
}

/* =======================
   TIPOS ATUALIZADOS PARA CARRINHO COM TAMANHOS
======================= */
export interface ProdutoTamanho {
  id: string
  nome: string
  tipo: string
  estoque: number
  ordem: number
}

export interface CartItemProduto {
  id: string
  nome: string
  preco: number
  descricao?: string
  estoque: number
  produto_midias?: Array<{
    url: string
    tipo: string
  }>
  produto_tamanhos?: ProdutoTamanho[]
}

export interface CartItem {
  id: string
  user_id: string
  produto_id: string
  tamanho_id: string | null
  quantidade: number
  created_at: string
  updated_at: string
  
  // Relacionamentos
  produto?: CartItemProduto
  tamanho?: ProdutoTamanho
  
  // Calculados
  subtotal?: number
  preco_unitario?: number
  estoque_disponivel?: number
  estoque_suficiente?: boolean
  mensagem_estoque?: string | null
}

export interface CartSummary {
  total_itens: number
  total_produtos: number
  total_valor: number
  tem_itens_sem_estoque: boolean
}

export interface CartResponse {
  success: boolean
  cart: CartItem[]
  summary?: CartSummary
  user_id?: string
  message?: string
}

/* =======================
   CART API COMPLETA (ADMIN + CLIENTE)
======================= */
export const cartAPI = {
  // ====================
  // 👑 ROTAS ADMIN
  // ====================
  
  // 📦 Obter carrinho de qualquer usuário (ADMIN)
  getUserCart: (userId: string): Promise<CartResponse> => 
    fetchAPI(`/cart/${userId}`),
  
  // 🧹 Limpar carrinho de usuário específico (ADMIN)
  clearUserCart: (userId: string): Promise<{ success: boolean; message: string; user_id: string }> =>
    fetchAPI(`/cart/${userId}/clear`, { method: "DELETE" }),
  
  // ====================
  // 👤 ROTAS CLIENTE (usuário logado)
  // ====================
  
  // 📦 Obter carrinho do usuário logado
  getMyCart: (): Promise<CartResponse> => 
    fetchAPI('/cart'),
  
  // ➕ Adicionar item ao carrinho
  addItem: (data: {
    produto_id: string
    quantidade?: number
    tamanho_id?: string | null
  }): Promise<{ 
    success: boolean 
    message: string 
    item?: CartItem 
  }> =>
    fetchAPI('/cart', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  // 🔄 Atualizar quantidade de item
  updateItemQuantity: (itemId: string, quantidade: number): Promise<{ 
    success: boolean 
    message: string 
    item?: CartItem 
  }> =>
    fetchAPI(`/cart/${itemId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantidade }),
    }),
  
  // ❌ Remover item do carrinho
  removeItem: (itemId: string): Promise<{ 
    success: boolean 
    message: string 
    data?: any 
  }> =>
    fetchAPI(`/cart/${itemId}`, { method: 'DELETE' }),
  
  // 🧹 Limpar carrinho próprio
  clearMyCart: (): Promise<{ 
    success: boolean 
    message: string 
    data?: any 
  }> =>
    fetchAPI('/cart', { method: 'DELETE' }),
  
  // ====================
  // 🔧 FUNÇÕES AUXILIARES
  // ====================
  
  // 📊 Verificar estoque em tempo real
  checkStock: async (productId: string, quantity: number, sizeId?: string): Promise<{
    available: boolean
    stock: number
    message?: string
  }> => {
    try {
      // Esta função seria ideal no backend, mas podemos fazer uma verificação básica
      // Na prática, o backend já faz essa verificação no addToCart
      return { available: true, stock: 999 } // Placeholder
    } catch (error) {
      console.error('Erro ao verificar estoque:', error)
      return { available: false, stock: 0, message: 'Erro ao verificar estoque' }
    }
  },
  
  // 🔍 Verificar se produto com tamanho já está no carrinho
  checkItemInCart: async (productId: string, sizeId?: string): Promise<CartItem | null> => {
    try {
      const cart = await cartAPI.getMyCart()
      return cart.cart.find(item => 
        item.produto_id === productId && 
        item.tamanho_id === (sizeId || null)
      ) || null
    } catch (error) {
      console.error('Erro ao verificar item no carrinho:', error)
      return null
    }
  }
}

/* =======================
   UTILITÁRIOS PARA CARRINHO (MELHORADOS)
======================= */

// Calcular total do carrinho com base nos itens formatados
export const calculateCartTotal = (cart: CartItem[]): number => {
  return cart.reduce((total, item) => {
    const preco = item.preco_unitario || item.produto?.preco || 0
    const quantidade = item.quantidade || 1
    return total + (preco * quantidade)
  }, 0)
}

// Calcular quantidade total de itens
export const calculateCartItems = (cart: CartItem[]): number => {
  return cart.reduce((total, item) => total + (item.quantidade || 1), 0)
}

// Formatar moeda
export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
  }).format(value)
}

// Formatar data
export const formatDate = (dateString: string | null, includeTime: boolean = false): string => {
  if (!dateString) return '-'
  try {
    const date = new Date(dateString)
    if (includeTime) {
      return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    }
    return date.toLocaleDateString('pt-BR')
  } catch {
    return dateString
  }
}

// Verificar disponibilidade de estoque
export const checkItemStock = (item: CartItem): {
  available: boolean
  stock: number
  message?: string
} => {
  if (item.tamanho_id && item.tamanho) {
    const available = item.quantidade <= item.tamanho.estoque
    return {
      available,
      stock: item.tamanho.estoque,
      message: available ? undefined : `Estoque insuficiente para o tamanho ${item.tamanho.nome}. Disponível: ${item.tamanho.estoque}`
    }
  } else if (item.produto) {
    const available = item.quantidade <= item.produto.estoque
    return {
      available,
      stock: item.produto.estoque,
      message: available ? undefined : `Estoque insuficiente. Disponível: ${item.produto.estoque}`
    }
  }
  return { available: true, stock: 999 }
}

// Obter URL da imagem do produto
export const getProductImage = (item: CartItem): string => {
  return item.produto?.produto_midias?.[0]?.url || '/placeholder-product.jpg'
}

// Obter nome do tamanho formatado
export const getSizeName = (item: CartItem): string => {
  if (!item.tamanho_id) return 'Único'
  return item.tamanho?.nome || `Tamanho ${item.tamanho_id.slice(0, 4)}`
}

// Calcular subtotal do item
export const calculateItemSubtotal = (item: CartItem): number => {
  const preco = item.preco_unitario || item.produto?.preco || 0
  return preco * item.quantidade
}

// Gerar resumo do carrinho
export const generateCartSummary = (cart: CartItem[]): {
  totalItems: number
  totalProducts: number
  totalValue: number
  hasOutOfStock: boolean
  items: Array<{
    id: string
    name: string
    quantity: number
    price: number
    subtotal: number
    image: string
    size?: string
    inStock: boolean
    stockMessage?: string
  }>
} => {
  const items = cart.map(item => {
    const stockInfo = checkItemStock(item)
    return {
      id: item.id,
      name: item.produto?.nome || 'Produto não encontrado',
      quantity: item.quantidade,
      price: item.produto?.preco || 0,
      subtotal: calculateItemSubtotal(item),
      image: getProductImage(item),
      size: getSizeName(item),
      inStock: stockInfo.available,
      stockMessage: stockInfo.message
    }
  })
  
  return {
    totalItems: calculateCartItems(cart),
    totalProducts: cart.length,
    totalValue: calculateCartTotal(cart),
    hasOutOfStock: items.some(item => !item.inStock),
    items
  }
}

// Validar carrinho antes do checkout
export const validateCartForCheckout = (cart: CartItem[]): {
  valid: boolean
  errors: string[]
  warnings: string[]
} => {
  const errors: string[] = []
  const warnings: string[] = []
  
  if (cart.length === 0) {
    errors.push('Carrinho vazio')
  }
  
  cart.forEach(item => {
    const stockInfo = checkItemStock(item)
    if (!stockInfo.available) {
      errors.push(`${item.produto?.nome || 'Produto'}: ${stockInfo.message}`)
    }
  })
  
  return {
    valid: errors.length === 0,
    errors,
    warnings
  }
}

/* =======================
   HOOKS ÚTEIS (opcional)
======================= */

// Hook para gerenciar carrinho (exemplo)
export const useCart = () => {
  // Implementação do hook se necessário
  return {
    // Funções do hook
  }
}

export default {
  cartAPI,
  calculateCartTotal,
  calculateCartItems,
  formatCurrency,
  formatDate,
  checkItemStock,
  getProductImage,
  getSizeName,
  calculateItemSubtotal,
  generateCartSummary,
  validateCartForCheckout,
}