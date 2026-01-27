// lib/api-subcategories.ts
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://192.168.1.107:3001/api"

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

export const subcategoriesAPI = {
  // GET - Listar todas as subcategorias ou por categoria
  getAll: (params?: {
    categoria_id?: string;
    ativa?: boolean;
  }) => {
    const query = new URLSearchParams();
    if (params?.categoria_id) query.append("categoria_id", params.categoria_id);
    if (params?.ativa !== undefined) query.append("ativa", params.ativa.toString());
    
    return fetchAPI(`/subcategories${query.toString() ? `?${query.toString()}` : ""}`);
  },

  // GET - Subcategoria por ID
  getById: (id: string) => fetchAPI(`/subcategories/${id}`),

  // GET - Subcategoria por slug
  getBySlug: (slug: string) => fetchAPI(`/subcategories/${slug}`),

  // POST - Criar subcategoria
  create: (data: {
    categoria_id: string;
    nome: string;
    slug?: string;
    descricao?: string;
    ordem?: number;
  }) => fetchAPI("/subcategories", {
    method: "POST",
    body: JSON.stringify(data),
  }),

  // PUT - Atualizar subcategoria
  update: (id: string, data: any) => fetchAPI(`/subcategories/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  }),

  // DELETE - Excluir subcategoria
  delete: (id: string) => fetchAPI(`/subcategories/${id}`, { method: "DELETE" }),
};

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
  categoria?: {
    id: string;
    nome: string;
    slug: string;
  };
}