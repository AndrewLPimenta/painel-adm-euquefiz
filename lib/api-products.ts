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
      const error = await response.json()
      message = error.message || error.error || message
    } catch {}
    throw new Error(message)
  }

  return response.json()
}

/* =======================
   PRODUCTS (ADMIN + PUBLIC)
======================= */
export const productsAPI = {
  // GET - Listar todos os produtos
  getAll: (params?: {
    page?: number
    limit?: number
    category?: string
    sort?: string
  }) => {
    const query = new URLSearchParams()
    if (params?.page) query.append('page', params.page.toString())
    if (params?.limit) query.append('limit', params.limit.toString())
    if (params?.category) query.append('category', params.category)
    if (params?.sort) query.append('sort', params.sort)
    
    const queryString = query.toString()
    return fetchAPI(`/products${queryString ? `?${queryString}` : ''}?embed=categoria,cores,midias`)
  },

  // GET - Produto por ID
  getById: (id: string) =>
    fetchAPI(`/products/${id}?embed=categoria,cores,midias`),

  // GET - Produto por slug
  getBySlug: (slug: string) =>
    fetchAPI(`/products/slug/${slug}?embed=categoria,cores,midias`),

  // GET - Buscar produtos
  search: (q: string, params?: {
    category?: string
    minPrice?: number
    maxPrice?: number
  }) => {
    const query = new URLSearchParams({ q })
    if (params?.category) query.append('category', params.category)
    if (params?.minPrice) query.append('minPrice', params.minPrice.toString())
    if (params?.maxPrice) query.append('maxPrice', params.maxPrice.toString())
    
    return fetchAPI(`/products/search?${query.toString()}`)
  },

  // GET - Produtos em destaque
  featured: (limit: number = 8) =>
    fetchAPI(`/products/featured?limit=${limit}`),

  // GET - Produtos relacionados
  related: (productId: string, categoryId: string, limit: number = 4) =>
    fetchAPI(`/products/${productId}/related?category=${categoryId}&limit=${limit}`),

  // POST - Criar produto
  create: (data: any) =>
    fetchAPI("/products", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // PUT - Atualizar produto
  update: (id: string, data: any) =>
    fetchAPI(`/products/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  // PATCH - Atualizar parcialmente
  patch: (id: string, data: any) =>
    fetchAPI(`/products/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  // DELETE - Excluir produto
  delete: (id: string) =>
    fetchAPI(`/products/${id}`, { method: "DELETE" }),

  // GET - Estatísticas de produtos
  stats: () => fetchAPI("/products/stats"),

  // POST - Upload de imagem para produto
  uploadImage: async (productId: string, formData: FormData) => {
    const token = getToken()
    
    const response = await fetch(`${API_URL}/products/${productId}/images`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    })

    if (!response.ok) {
      throw new Error("Erro ao fazer upload da imagem")
    }

    return response.json()
  },
}

/* =======================
   CATEGORIES
======================= */
export const categoriesAPI = {
  // GET - Listar todas as categorias
  getAll: (params?: { withProducts?: boolean }) => {
    const query = new URLSearchParams()
    if (params?.withProducts) query.append('withProducts', 'true')
    
    const queryString = query.toString()
    return fetchAPI(`/categories${queryString ? `?${queryString}` : ''}`)
  },

  // GET - Categoria por ID
  getById: (id: string) =>
    fetchAPI(`/categories/${id}?embed=produtos`),

  // GET - Categoria por slug
  getBySlug: (slug: string) =>
    fetchAPI(`/categories/${slug}?embed=produtos`),

  // GET - Categorias com contagem de produtos
  getWithCount: () =>
    fetchAPI("/categories/with-count"),

  // POST - Criar categoria
  create: (data: { nome: string; slug: string; descricao?: string; imagem?: string }) =>
    fetchAPI("/categories", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // PUT - Atualizar categoria
  update: (id: string, data: any) =>
    fetchAPI(`/categories/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  // PATCH - Atualizar parcialmente
  patch: (id: string, data: any) =>
    fetchAPI(`/categories/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  // DELETE - Excluir categoria
  delete: (id: string) =>
    fetchAPI(`/categories/${id}`, { method: "DELETE" }),

  // GET - Produtos por categoria
  getProducts: (categoryId: string, params?: {
    page?: number
    limit?: number
    sort?: string
  }) => {
    const query = new URLSearchParams()
    if (params?.page) query.append('page', params.page.toString())
    if (params?.limit) query.append('limit', params.limit.toString())
    if (params?.sort) query.append('sort', params.sort)
    
    const queryString = query.toString()
    return fetchAPI(`/categories/${categoryId}/products${queryString ? `?${queryString}` : ''}`)
  },
}

/* =======================
   COLORS (CORES)
======================= */
export const colorsAPI = {
  // GET - Listar todas as cores
  getAll: () => fetchAPI("/colors"),

  // GET - Cor por ID
  getById: (id: string) => fetchAPI(`/colors/${id}`),

  // POST - Criar cor
  create: (data: { nome: string; codigo: string }) =>
    fetchAPI("/colors", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // PUT - Atualizar cor
  update: (id: string, data: any) =>
    fetchAPI(`/colors/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  // DELETE - Excluir cor
  delete: (id: string) =>
    fetchAPI(`/colors/${id}`, { method: "DELETE" }),
}

/* =======================
   UPLOAD (PARA PRODUTOS)
======================= */
export const uploadAPI = {
  // POST - Upload de arquivo
  upload: async (formData: FormData) => {
    const token = getToken()

    const response = await fetch(`${API_URL}/upload`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    })

    if (!response.ok) {
      throw new Error("Erro ao fazer upload")
    }

    return response.json()
  },

  // DELETE - Excluir arquivo
  delete: (url: string) =>
    fetchAPI("/upload", {
      method: "DELETE",
      body: JSON.stringify({ url }),
    }),

  // POST - Upload múltiplo
  uploadMultiple: async (files: File[]) => {
    const token = getToken()
    const formData = new FormData()
    
    files.forEach((file, index) => {
      formData.append(`files`, file)
    })

    const response = await fetch(`${API_URL}/upload/multiple`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    })

    if (!response.ok) {
      throw new Error("Erro ao fazer upload das imagens")
    }

    return response.json()
  },
}

/* =======================
   EXPORT DEFAULT
======================= */
export default {
  productsAPI,
  categoriesAPI,
  colorsAPI,
  uploadAPI,
}

/* =======================
   TIPOS (TypeScript)
======================= */
export interface Product {
  id: string
  nome: string
  slug: string
  descricao: string
  preco: number
  preco_promocional?: number
  estoque: number
  sku?: string
  categoria_id: string
  destaque: boolean
  ativo: boolean
  created_at: string
  updated_at: string
  categoria?: Category
  cores?: Color[]
  midias?: Media[]
}

export interface Category {
  id: string
  nome: string
  slug: string
  descricao?: string
  imagem?: string
  created_at: string
  updated_at: string
  produtos_count?: number
  produtos?: Product[]
}

export interface Color {
  id: string
  nome: string
  codigo: string // hex color
  created_at: string
}

export interface Media {
  id: string
  url: string
  tipo: 'imagem' | 'video'
  ordem: number
  produto_id: string
  created_at: string
}

export interface ProductFilters {
  category?: string
  minPrice?: number
  maxPrice?: number
  colors?: string[]
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'name'
  page?: number
  limit?: number
}