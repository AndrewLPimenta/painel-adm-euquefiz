// context/auth-context.tsx - VERSÃO ATUALIZADA
"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"
import { authAPI, isAdmin, clearAuthToken, saveAuthToken, getUserFromToken } from "@/lib/api-auth"

interface User {
  id: string
  email: string
  nome: string
  role?: string
}

interface AuthContextType {
  user: User | null
  loading: boolean
  isAuthenticated: boolean
  isUserAdmin: boolean
  login: (email: string, password: string, remember?: boolean) => Promise<void>
  logout: () => void
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  isAuthenticated: false,
  isUserAdmin: false,
  login: async () => {},
  logout: () => {},
  refreshUser: async () => {},
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      // Primeiro, tenta pegar dados do token (mais rápido)
      const userFromToken = getUserFromToken()
      
      if (!userFromToken) {
        setLoading(false)
        return
      }

      // Define usuário básico do token imediatamente
      setUser(userFromToken)

      // Tenta buscar dados completos do servidor
      try {
        const userData = await authAPI.profile()
        if (userData?.success && userData.data) {
          setUser(userData.data)
        }
      } catch (profileError) {
        console.warn("Não foi possível buscar perfil completo:", profileError)
        // Mantém dados do token se falhar
      }
      
    } catch (error) {
      console.error("Erro ao verificar autenticação:", error)
    } finally {
      setLoading(false)
    }
  }

// context/auth-context.tsx - ADICIONE REDIRECIONAMENTO
const login = async (email: string, password: string, remember: boolean = false) => {
  try {
    setLoading(true)
    const response = await authAPI.login({ email, password })
    
    if (response.token) {
      saveAuthToken(response.token, remember)
      
      // Tenta buscar perfil completo
      try {
        const userData = await authAPI.profile()
        if (userData?.success && userData.data) {
          setUser(userData.data)
        } else {
          // Se não conseguir, usa dados da resposta do login
          setUser(response.user || {
            id: response.data?.id,
            email: response.data?.email || email,
            nome: response.data?.nome || "Administrador",
            role: response.data?.role || "admin"
          })
        }
      } catch (profileError) {
        console.warn("Não foi possível buscar perfil:", profileError)
        // Usa dados da resposta do login
        if (response.user) {
          setUser(response.user)
        }
      }
      
      // 🔴 AQUI ESTÁ O PROBLEMA - ADICIONE O REDIRECIONAMENTO
      console.log("✅ Login bem-sucedido, redirecionando...");
      
      // Opção 1: Redirecionamento com window.location (mais confiável)
      window.location.href = "/admin/dashboard";
      
      // Opção 2: Se quiser usar router, precisa passar como parâmetro
      // router.push("/admin/dashboard");
      
    } else {
      throw new Error("Token não recebido")
    }
  } catch (error: any) {
    console.error("Erro no login:", error)
    throw error
  } finally {
    setLoading(false)
  }
}

  const logout = () => {
    clearAuthToken()
    setUser(null)
    // Opcional: chamar API logout
    authAPI.logout().catch(console.error)
    window.location.href = "/"
  }

  const refreshUser = async () => {
    try {
      const userData = await authAPI.profile()
      if (userData?.success && userData.data) {
        setUser(userData.data)
      }
    } catch (error) {
      console.error("Erro ao atualizar usuário:", error)
      // Não faz logout automático para não interromper usuário
    }
  }

  const value: AuthContextType = {
    user,
    loading,
    isAuthenticated: !!user,
    isUserAdmin: isAdmin(),
    login,
    logout,
    refreshUser,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth deve ser usado dentro de um AuthProvider")
  }
  return context
}