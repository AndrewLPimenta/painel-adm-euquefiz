// lib/api-analytics.ts - VERSÃO CORRIGIDA
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://192.168.1.107:3001/api"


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
      
      console.error("❌ Erro na API Analytics:", {
        endpoint,
        status: response.status,
        statusText: response.statusText,
      })
      
      throw new Error(message)
    }

    return response.json()
  } catch (error) {
    console.error("❌ Erro de fetch em Analytics:", error)
    throw error
  }
}

export const analyticsAPI = {
  // Dashboard admin - Dados consolidados
  getDashboard: () => fetchAPI("/analytics/dashboard"),
  
  // Vendas mensais (antiga getAnalytics)
  getSales: () => fetchAPI("/analytics/sales"),
  
  // Tráfego por hora
  getTraffic: () => fetchAPI("/analytics/traffic"),
  
  // Top produtos clicados
  getTopProducts: () => fetchAPI("/analytics/top-products"),
  
  // Categorias com contagem
  getCategories: () => fetchAPI("/analytics/categories"),
  
  // Produtos mais vendidos
  getTopSelling: () => fetchAPI("/analytics/top-selling"),
  
  // Receita com filtro de datas
  getRevenue: (startDate?: string, endDate?: string) => {
    const params = new URLSearchParams()
    if (startDate) params.append("startDate", startDate)
    if (endDate) params.append("endDate", endDate)
    return fetchAPI(`/analytics/revenue?${params.toString()}`)
  },
  
  // Tracking de eventos
  trackEvent: (data: {
    user_id?: string
    evento: "click" | "view" | "add_to_cart" | "purchase" | "abandon_cart"
    produto_id?: string
    page?: string
    metadata?: any
  }) =>
    fetchAPI("/analytics/event", {
      method: "POST",
      body: JSON.stringify(data),
    }),
}

// ⚠️ REMOVA a função getAnalytics que não existe no backend!
// export const analyticsAPI = {
//   getAnalytics: () => fetchAPI("/analytics"), // ❌ NÃO EXISTE MAIS
//   ...
// }

export default analyticsAPI