// lib/api-coupons.ts - API ESPECÍFICA PARA CUPONS (CORRIGIDA)
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://192.168.1.102:3001/api"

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
   PRODUCTS (ADMIN + PUBLIC) - ATUALIZADO
======================= */
export const productsAPI = {
  // GET - Listar todos os produtos (público)
  getAll: (params?: {
    page?: number;
    limit?: number;
    categoria_id?: string;
    subcategoria_id?: string;
    include?: "all" | "basic";
  }) => {
    const query = new URLSearchParams();
    if (params?.page) query.append("page", params.page.toString());
    if (params?.limit) query.append("limit", params.limit.toString());
    if (params?.categoria_id) query.append("categoria_id", params.categoria_id);
    if (params?.subcategoria_id) query.append("subcategoria_id", params.subcategoria_id);
    if (params?.include) query.append("include", params.include);
    
    return fetchAPI(`/products${query.toString() ? `?${query.toString()}` : ""}`);
  },

  // GET - Painel admin de produtos
  getAdmin: (params?: {
    page?: number;
    limit?: number;
    status?: string;
    categoria_id?: string;
    subcategoria_id?: string;
    estoque_min?: number;
    estoque_max?: number;
    ativo?: boolean;
    search?: string;
  }) => {
    const query = new URLSearchParams();
    if (params?.page) query.append("page", params.page.toString());
    if (params?.limit) query.append("limit", params.limit.toString());
    if (params?.status) query.append("status", params.status);
    if (params?.categoria_id) query.append("categoria_id", params.categoria_id);
    if (params?.subcategoria_id) query.append("subcategoria_id", params.subcategoria_id);
    if (params?.estoque_min !== undefined) query.append("estoque_min", params.estoque_min.toString());
    if (params?.estoque_max !== undefined) query.append("estoque_max", params.estoque_max.toString());
    if (params?.ativo !== undefined) query.append("ativo", params.ativo.toString());
    if (params?.search) query.append("search", params.search);
    
    return fetchAPI(`/products${query.toString() ? `?${query.toString()}` : ""}`);
  },

  // GET - Produto por ID
  getById: (id: string) => fetchAPI(`/products/${id}?include=all`),

  // GET - Produto por slug
  getBySlug: (slug: string) => fetchAPI(`/products/slug/${slug}?include=all`),

  // GET - Produto completo (com tudo)
  getComplete: (id: string) => fetchAPI(`/products/${id}/complete`),

  // GET - Buscar produtos
  search: (q: string, params?: {
    categoria_id?: string;
    minPrice?: number;
    maxPrice?: number;
  }) => {
    const query = new URLSearchParams({ q });
    if (params?.categoria_id) query.append("categoria_id", params.categoria_id);
    if (params?.minPrice) query.append("minPrice", params.minPrice.toString());
    if (params?.maxPrice) query.append("maxPrice", params.maxPrice.toString());
    
    return fetchAPI(`/products/search?${query.toString()}`);
  },

  // GET - Produtos em destaque
  featured: (limit: number = 8) => fetchAPI(`/products/featured?limit=${limit}`),

  // POST - Criar produto (admin)
  create: (data: any) => fetchAPI("/products", {
    method: "POST",
    body: JSON.stringify(data),
  }),

  // POST - Criar produto completo (admin)
  createComplete: (data: any) => fetchAPI("/products/complete", {
    method: "POST",
    body: JSON.stringify(data),
  }),

  // PUT - Atualizar produto
  update: (id: string, data: any) => fetchAPI(`/products/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  }),

  // PATCH - Atualizar estoque do produto
  updateStock: (id: string, data: { estoque: number; operacao?: "set" | "add" | "subtract" }) => 
    fetchAPI(`/products/${id}/estoque`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  // DELETE - Excluir produto
  delete: (id: string) => fetchAPI(`/products/${id}`, { method: "DELETE" }),

  // GET - Estatísticas de produtos
  stats: () => fetchAPI("/products/stats"),
};

/* =======================
   PRODUCT SIZES (TAMANHOS)
======================= */
export const sizesAPI = {
  // GET - Listar tamanhos de um produto
  getByProduct: (productId: string) => fetchAPI(`/products/${productId}/sizes`),

  // POST - Adicionar tamanho a um produto
  create: (productId: string, data: {
    nome: string;
    tipo?: string;
    estoque: number;
    ordem?: number;
  }) => fetchAPI(`/products/${productId}/sizes`, {
    method: "POST",
    body: JSON.stringify(data),
  }),

  // PUT - Atualizar tamanho
  update: (sizeId: string, data: any) => fetchAPI(`/sizes/${sizeId}`, {
    method: "PUT",
    body: JSON.stringify(data),
  }),

  // PATCH - Atualizar estoque do tamanho
  updateStock: (sizeId: string, data: { estoque: number; operacao?: "set" | "add" | "subtract" }) => 
    fetchAPI(`/sizes/${sizeId}/stock`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  // DELETE - Remover tamanho
  delete: (sizeId: string) => fetchAPI(`/sizes/${sizeId}`, { method: "DELETE" }),
};

/* =======================
   PRODUCT REVIEWS (AVALIAÇÕES)
======================= */
export const reviewsAPI = {
  // GET - Listar avaliações de um produto
  getByProduct: (productId: string, params?: {
    page?: number;
    limit?: number;
    sort?: "newest" | "highest" | "lowest";
  }) => {
    const query = new URLSearchParams();
    if (params?.page) query.append("page", params.page.toString());
    if (params?.limit) query.append("limit", params.limit.toString());
    if (params?.sort) query.append("sort", params.sort);
    
    return fetchAPI(`/products/${productId}/reviews${query.toString() ? `?${query.toString()}` : ""}`);
  },

  // GET - Verificar se pode avaliar produto
  canReview: (productId: string) => fetchAPI(`/products/${productId}/can-review`),

  // POST - Criar avaliação (cliente)
  create: (productId: string, data: {
    avaliacao: number;
    comentario: string;
    foto_url?: string;
  }) => fetchAPI(`/products/${productId}/reviews`, {
    method: "POST",
    body: JSON.stringify(data),
  }),

  // POST - Criar avaliação artificial (admin)
  createArtificial: (productId: string, data: {
    nome_avaliador: string;
    avaliacao: number;
    comentario: string;
    foto_url?: string;
  }) => fetchAPI(`/products/${productId}/reviews/artificial`, {
    method: "POST",
    body: JSON.stringify(data),
  }),

  // GET - Avaliações pendentes (admin)
  getPending: (params?: { page?: number; limit?: number }) => {
    const query = new URLSearchParams();
    if (params?.page) query.append("page", params.page.toString());
    if (params?.limit) query.append("limit", params.limit.toString());
    
    return fetchAPI(`/reviews/pending${query.toString() ? `?${query.toString()}` : ""}`);
  },

  // PUT - Atualizar status da avaliação (admin)
  updateStatus: (reviewId: string, status: "ativo" | "rejeitado") => 
    fetchAPI(`/reviews/${reviewId}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    }),

  // DELETE - Excluir avaliação (admin)
  delete: (reviewId: string) => fetchAPI(`/reviews/${reviewId}`, { method: "DELETE" }),
};

/* =======================
   CATEGORIES (mantido)
======================= */
export const categoriesAPI = {
  getAll: (params?: { withProducts?: boolean }) => {
    const query = new URLSearchParams();
    if (params?.withProducts) query.append("withProducts", "true");
    
    return fetchAPI(`/categories${query.toString() ? `?${query.toString()}` : ""}`);
  },

  getById: (id: string) => fetchAPI(`/categories/${id}`),

  getBySlug: (slug: string) => fetchAPI(`/categories/${slug}`),

  getWithCount: () => fetchAPI("/categories/with-count"),

  create: (data: { nome: string; slug: string; descricao?: string; imagem?: string }) =>
    fetchAPI("/categories", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id: string, data: any) =>
    fetchAPI(`/categories/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    fetchAPI(`/categories/${id}`, { method: "DELETE" }),
};

/* =======================
   COLORS
======================= */
export const colorsAPI = {
  getAll: () => fetchAPI("/colors"),
  getById: (id: string) => fetchAPI(`/colors/${id}`),
  create: (data: { nome: string; codigo: string }) =>
    fetchAPI("/colors", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id: string, data: any) =>
    fetchAPI(`/colors/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  delete: (id: string) => fetchAPI(`/colors/${id}`, { method: "DELETE" }),
};

/* =======================
   UPLOAD
======================= */
export const uploadAPI = {
  upload: async (formData: FormData) => {
    const token = getToken();
    const response = await fetch(`${API_URL}/upload`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });

    if (!response.ok) {
      throw new Error("Erro ao fazer upload");
    }
    return response.json();
  },

  delete: (url: string) =>
    fetchAPI("/upload", {
      method: "DELETE",
      body: JSON.stringify({ url }),
    }),

  uploadMultiple: async (files: File[]) => {
    const token = getToken();
    const formData = new FormData();
    
    files.forEach((file) => {
      formData.append("files", file);
    });

    const response = await fetch(`${API_URL}/upload/multiple`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });

    if (!response.ok) {
      throw new Error("Erro ao fazer upload das imagens");
    }
    return response.json();
  },
};

/* =======================
   EXPORT DEFAULT
======================= */
export default {
  productsAPI,
  categoriesAPI,
  colorsAPI,
  uploadAPI,
  sizesAPI,
  reviewsAPI,
};

/* =======================
   TIPOS (TypeScript) ATUALIZADOS
======================= */
export interface Product {
  id: string;
  nome: string;
  slug: string;
  descricao: string;
  descricao_detalhada?: string;
  preco: number;
  preco_original?: number | null;
  estoque: number;
  estoque_total?: number;
  categoria_id: string;
  subcategoria_id?: string | null;
  status: string;
  ativo: boolean;
  avaliacao: number;
  total_avaliacoes: number;
  created_at: string;
  updated_at: string;
  
  // Relacionamentos
  categorias?: Category;
  subcategorias?: Subcategory;
  produto_cores?: ProductColor[];
  produto_midias?: ProductMedia[];
  produto_tamanhos?: ProductSize[];
  produto_avaliacoes?: ProductReview[];
  stats?: {
    no_carrinho: number;
    vendidos: number;
    estoque_status: 'normal' | 'baixo' | 'esgotado';
  };
}

export interface Subcategory {
  id: string;
  categoria_id: string;
  nome: string;
  slug: string;
  descricao?: string;
  ordem: number;
  ativa: boolean;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  nome: string;
  slug: string;
  descricao?: string;
  imagem?: string;
  created_at: string;
  updated_at: string;
  produtos_count?: number;
}

export interface ProductColor {
  id: string;
  produto_id: string;
  nome: string;
  created_at: string;
}

export interface ProductMedia {
  id: string;
  produto_id: string;
  tipo: "imagem" | "video";
  url: string;
  thumbnail?: string;
  created_at: string;
}

export interface ProductSize {
  id: string;
  produto_id: string;
  nome: string;
  tipo: "texto" | "numérico";
  estoque: number;
  ordem: number;
  created_at: string;
  updated_at: string;
}

export interface ProductReview {
  id: string;
  produto_id: string;
  user_id?: string;
  pedido_id?: string;
  nome_avaliador: string;
  avaliacao: number;
  comentario: string;
  foto_url?: string;
  admin_created: boolean;
  verified_purchase: boolean;
  status: "pendente" | "ativo" | "rejeitado";
  created_at: string;
  updated_at: string;
}

export interface Color {
  id: string;
  nome: string;
  codigo: string;
  created_at: string;
}

export interface ProductFilters {
  categoria_id?: string;
  subcategoria_id?: string;
  minPrice?: number;
  maxPrice?: number;
  colors?: string[];
  status?: string;
  sort?: "newest" | "price_asc" | "price_desc" | "name";
  page?: number;
  limit?: number;
  search?: string;
}