// lib/api-categories.ts
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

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
    console.error("❌ [Categories API] Erro:", error);
    throw error;
  }
}

/* =======================
   CATEGORIAS
======================= */
export const categoriesAPI = {
  // GET - Listar todas as categorias
  getAll: (params?: {
    ativa?: boolean;
  }) => {
    const query = new URLSearchParams();
    if (params?.ativa !== undefined) query.append("ativa", params.ativa.toString());
    
    return fetchAPI(`/categories${query.toString() ? `?${query.toString()}` : ""}`);
  },

  // GET - Categoria por ID
  getById: (id: string) => fetchAPI(`/categories/${id}`),

  // GET - Categoria por slug
  getBySlug: (slug: string) => fetchAPI(`/categories/slug/${slug}`),

  // POST - Criar categoria
  create: (data: {
    nome: string;
    slug?: string;
    descricao?: string;
    ordem?: number;
  }) => fetchAPI("/categories", {
    method: "POST",
    body: JSON.stringify(data),
  }),

  // PUT - Atualizar categoria
  update: (id: string, data: any) => fetchAPI(`/categories/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  }),

  // DELETE - Excluir categoria
  delete: (id: string) => fetchAPI(`/categories/${id}`, { method: "DELETE" }),
};

export interface Category {
  id: string;
  nome: string;
  slug: string;
  descricao?: string;
  ordem: number;
  ativa: boolean;
  created_at: string;
  updated_at: string;
}