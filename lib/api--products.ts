// lib/api-products.ts - VERSÃO COMPLETA CORRIGIDA
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://192.168.1.107:3001/api"

/* =======================
   TOKEN HELPER
======================= */
function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token") || sessionStorage.getItem("token");
}

/* =======================
   FETCH WRAPPER
======================= */
async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  const token = getToken();
  
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      headers,
      ...options,
    });

    if (!response.ok) {
      let message = `Erro ${response.status}: ${response.statusText}`;
      try {
        const errorData = await response.json();
        message = errorData.message || errorData.error || message;
      } catch {}
      
      throw new Error(message);
    }

    return await response.json();
  } catch (error) {
    console.error("❌ [Products API] Erro:", error);
    throw error;
  }
}

/* =======================
   PRODUTOS - COMPLETA
======================= */
export const productsAPI = {
  // GET - Listar todos os produtos (ADMIN - com autenticação)
  getAllAdmin: (params?: {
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
    if (params?.estoque_min) query.append("estoque_min", params.estoque_min.toString());
    if (params?.estoque_max) query.append("estoque_max", params.estoque_max.toString());
    if (params?.ativo !== undefined) query.append("ativo", params.ativo.toString());
    if (params?.search) query.append("search", params.search);
    
    return fetchAPI(`/products/admin/products${query.toString() ? `?${query.toString()}` : ""}`);
  },

  // GET - Listar produtos públicos (para a loja - sem autenticação)
  getAll: (params?: {
    page?: number;
    limit?: number;
    categoria_id?: string;
    subcategoria_id?: string;
    disponivel?: string;
    search?: string;
  }) => {
    const query = new URLSearchParams();
    if (params?.page) query.append("page", params.page.toString());
    if (params?.limit) query.append("limit", params.limit.toString());
    if (params?.categoria_id) query.append("categoria_id", params.categoria_id);
    if (params?.subcategoria_id) query.append("subcategoria_id", params.subcategoria_id);
    if (params?.disponivel) query.append("disponivel", params.disponivel);
    if (params?.search) query.append("search", params.search);
    
    return fetchAPI(`/products${query.toString() ? `?${query.toString()}` : ""}`);
  },

  // GET - Produto por ID com todos os detalhes
getById: (id: string): Promise<Product> =>
  fetchAPI(`/products/${id}?include=all`),


  // GET - Produto completo (admin)
  getComplete: (id: string) => fetchAPI(`/products/${id}/complete`),

  // POST - Criar produto (ADMIN)
  create: (data: any) => fetchAPI("/products", {
    method: "POST",
    body: JSON.stringify(data),
  }),

  // PUT - Atualizar produto (ADMIN)
  update: (id: string, data: any) => fetchAPI(`/products/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  }),

  // DELETE - Deletar produto (ADMIN)
  delete: (id: string) => fetchAPI(`/products/${id}`, { method: "DELETE" }),

  // PATCH - Atualizar estoque do produto (ADMIN)
  updateStock: (id: string, data: { estoque: number; operacao?: 'set' | 'add' | 'subtract' }) => 
    fetchAPI(`/products/admin/products/${id}/estoque`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  // GET - Estatísticas de produtos (ADMIN)
  getStats: () => fetchAPI("/products/admin/products/stats"),

  // GET - Produtos em destaque (pública)
  getFeatured: () => fetchAPI("/products/featured"),

  // GET - Buscar produtos (pública)
  search: (query: string) => fetchAPI(`/products/search?q=${encodeURIComponent(query)}`),

  // GET - Produto por slug (pública)
  getBySlug: (slug: string) => fetchAPI(`/products/slug/${slug}`),
};

/* =======================
   TAMANHOS
======================= */
export const sizesAPI = {
  // GET - Tamanhos do produto (pública)
  getByProduct: (productId: string) => fetchAPI(`/products/${productId}/sizes`),

  // POST - Adicionar tamanho (ADMIN)
  add: (productId: string, data: {
    nome: string;
    tipo?: 'texto' | 'numero';
    estoque?: number;
    ordem?: number;
  }) => fetchAPI(`/products/${productId}/sizes`, {
    method: "POST",
    body: JSON.stringify(data),
  }),

  // PUT - Atualizar tamanho (ADMIN) - Rota: /api/:id
  update: (sizeId: string, data: any) => fetchAPI(`/${sizeId}`, {
    method: "PUT",
    body: JSON.stringify(data),
  }),

  // PATCH - Atualizar estoque do tamanho (ADMIN) - Rota: /api/:id/stock
  updateStock: (sizeId: string, data: { estoque: number; operacao?: 'set' | 'add' | 'subtract' }) => 
    fetchAPI(`/${sizeId}/stock`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  // DELETE - Deletar tamanho (ADMIN) - Rota: /api/:id
  delete: (sizeId: string) => fetchAPI(`/${sizeId}`, { method: "DELETE" }),
};

/* =======================
   AVALIAÇÕES
======================= */
export const reviewsAPI = {
  // GET - Avaliações do produto (pública)
  getByProduct: (productId: string, params?: {
    page?: number;
    limit?: number;
    sort?: 'newest' | 'highest' | 'lowest';
  }) => {
    const query = new URLSearchParams();
    if (params?.page) query.append("page", params.page.toString());
    if (params?.limit) query.append("limit", params.limit.toString());
    if (params?.sort) query.append("sort", params.sort);
    
    return fetchAPI(`/products/${productId}/reviews${query.toString() ? `?${query.toString()}` : ""}`);
  },

  // GET - Avaliações pendentes (ADMIN) - Rota: /api/reviews/pending
  getPending: (params?: { page?: number; limit?: number }) => {
    const query = new URLSearchParams();
    if (params?.page) query.append("page", params.page.toString());
    if (params?.limit) query.append("limit", params.limit.toString());
    
    return fetchAPI(`/reviews/pending${query.toString() ? `?${query.toString()}` : ""}`);
  },

  // POST - Criar avaliação (cliente autenticado)
  create: (productId: string, data: {
    avaliacao: number;
    comentario: string;
    foto_url?: string;
  }) => fetchAPI(`/products/${productId}/reviews`, {
    method: "POST",
    body: JSON.stringify(data),
  }),

  // POST - Criar avaliação artificial (ADMIN) - Rota: /api/products/:id/reviews/artificial
  createArtificial: (productId: string, data: {
    nome_avaliador: string;
    avaliacao: number;
    comentario: string;
    foto_url?: string;
  }) => fetchAPI(`/products/${productId}/reviews/artificial`, {
    method: "POST",
    body: JSON.stringify(data),
  }),

  // PUT - Atualizar status da avaliação (ADMIN) - Rota: /api/reviews/:id/status
  updateStatus: (reviewId: string, status: 'ativo' | 'rejeitado') => 
    fetchAPI(`/reviews/${reviewId}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    }),

  // DELETE - Deletar avaliação (ADMIN) - Rota: /api/reviews/:id
  delete: (reviewId: string) => fetchAPI(`/reviews/${reviewId}`, { method: "DELETE" }),

  // GET - Verificar se pode avaliar (cliente autenticado)
  canReview: (productId: string) => fetchAPI(`/products/${productId}/can-review`),
};

/* =======================
   TYPES
======================= */
export interface Product {
  id: string;
  nome: string;
  slug: string;
  descricao?: string;
  descricao_detalhada?: string;
  preco: number;
  preco_original?: number;
  categoria_id: string;
  subcategoria_id?: string;
  estoque: number;
  estoque_total?: number;
  status: 'ativo' | 'inativo';
  ativo: boolean;
  created_at: string;
  updated_at: string;
  categorias?: {
    id: string;
    nome: string;
    slug: string;
  };
  subcategorias?: {
    id: string;
    nome: string;
    slug: string;
  };
produto_cores?: Array<{
  id: string
  nome: string
  hex_code: string
}>
  produto_midias?: Array<{
    id: string;
    tipo: 'imagem' | 'video';
    url: string;
    thumbnail?: string;
  }>;
  produto_tamanhos?: Array<{
    id: string;
    nome: string;
    tipo: 'texto' | 'numero';
    estoque: number;
    ordem: number;
  }>;
  tem_tamanhos?: boolean;
  stats?: {
    no_carrinho: number;
    vendidos: number;
    estoque_status: 'normal' | 'baixo' | 'esgotado';
  };
}

export interface Review {
  id: string;
  produto_id: string;
  user_id?: string;
  nome_avaliador: string;
  avaliacao: number;
  comentario: string;
  foto_url?: string;
  verified_purchase: boolean;
  admin_created: boolean;
  status: 'ativo' | 'pendente' | 'rejeitado';
  created_at: string;
  pedido?: {
    id: string;
    numero: string;
  };
  produto?: {
    nome: string;
    imagem_url?: string;
  };
}

export interface ProductSize {
  id: string;
  produto_id: string;
  nome: string;
  tipo: 'texto' | 'numero';
  estoque: number;
  ordem: number;
  created_at: string;
  updated_at: string;
}

export interface ProductsStats {
  total: number;
  ativos: number;
  inativos: number;
  estoque: {
    baixo: number;
    zerado: number;
    normal: number;
    total: number;
  };
}

/* =======================
   FUNÇÕES AUXILIARES
======================= */
export const apiHelpers = {
  // Verificar autenticação
  checkAuth: () => {
    const token = getToken();
    return !!token;
  },

  // Testar token
  testToken: async () => {
    try {
      const response = await fetchAPI("/products/admin/products?limit=1");
      return response.success === true;
    } catch (error) {
      return false;
    }
  },

  // Logout
  logout: () => {
    localStorage.removeItem("token");
    sessionStorage.removeItem("token");
  }
};