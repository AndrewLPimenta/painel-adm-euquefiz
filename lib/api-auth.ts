
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://192.168.1.102:3001/api"

function getToken() {
  if (typeof window === "undefined") return null
  return localStorage.getItem("token") || sessionStorage.getItem("token")
}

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
   AUTH (APENAS ADMIN DO SISTEMA)
======================= */
export const authAPI = {
  // Login admin (sistema)
  login: (data: { email: string; password: string }) =>
    fetchAPI("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // Logout admin
  logout: () =>
    fetchAPI("/auth/logout", {
      method: "POST",
    }),

  // Perfil admin - CORREÇÃO: Use /users/profile (que existe no seu backend)
  profile: () => fetchAPI("/users/profile"), // <-- MUDADO DE /auth/profile PARA /users/profile

  // Verificar token (opcional - se existir no backend)
  verify: () => fetchAPI("/auth/verify"),

  // Refresh token (opcional - se existir no backend)
  refresh: () => fetchAPI("/auth/refresh", { method: "POST" }),
}

/* =======================
   ADMIN - USUÁRIOS DO SISTEMA
======================= */
export const adminUsersAPI = {
  // Listar todos os usuários admin
  getAll: () => fetchAPI("/users"),

  // Criar usuário admin
  create: (data: any) =>
    fetchAPI("/users", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // Atualizar usuário admin
  update: (id: string, data: any) =>
    fetchAPI(`/users/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  // Excluir usuário admin
  delete: (id: string) =>
    fetchAPI(`/users/${id}`, { method: "DELETE" }),

  // Perfil do usuário por ID (se necessário)
  getById: (id: string) => fetchAPI(`/users/${id}`),
}

/* =======================
   UTILITÁRIOS
======================= */
export const saveAuthToken = (token: string, remember: boolean = false) => {
  if (typeof window !== 'undefined') {
    if (remember) {
      localStorage.setItem('token', token)
    } else {
      sessionStorage.setItem('token', token)
    }
  }
}

export const clearAuthToken = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('token')
    sessionStorage.removeItem('token')
  }
}

export const getAuthToken = (): string | null => {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('token') || sessionStorage.getItem('token')
}

export const isAdmin = (): boolean => {
  const token = getToken()
  if (!token) return false

  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    return payload.role === 'admin'
  } catch {
    return false
  }
}

// Função auxiliar para decodificar token
export const decodeToken = (): any | null => {
  const token = getToken()
  if (!token) return null

  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    return payload
  } catch {
    return null
  }
}

// Função para verificar se token está expirado
export const isTokenExpired = (): boolean => {
  const token = getToken()
  if (!token) return true

  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    if (payload.exp && payload.exp < Date.now() / 1000) {
      return true
    }
    return false
  } catch {
    return true
  }
}

// Função para obter dados do usuário do token
export const getUserFromToken = (): { id: string; email: string; nome: string; role: string } | null => {
  const token = getToken()
  if (!token) return null

  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    return {
      id: payload.id,
      email: payload.email || '',
      nome: payload.nome || payload.name || 'Usuário',
      role: payload.role || 'user'
    }
  } catch {
    return null
  }
}

export default {
  authAPI,
  adminUsersAPI,
  saveAuthToken,
  clearAuthToken,
  getAuthToken,
  isAdmin,
  decodeToken,
  isTokenExpired,
  getUserFromToken
}