// components/theme-provider.tsx - VERSÃO CORRIGIDA PARA SSR (tema claro por padrão)
"use client"

import * as React from "react"
import { createContext, useContext, useEffect, useState } from "react"

type Theme = "light" | "dark" | "system"

type ThemeContextType = {
  theme: Theme
  toggleTheme: () => void
  setTheme: (theme: Theme) => void
  resolvedTheme: "light" | "dark"
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function ThemeProvider({ 
  children,
  defaultTheme = "light", // ALTERADO: tema claro por padrão
  storageKey = "admin-theme",
}: { 
  children: React.ReactNode
  defaultTheme?: Theme
  storageKey?: string
}) {
  // Inicializa com undefined durante SSR, depois atualiza no cliente
  const [theme, setThemeState] = useState<Theme>(undefined!)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    
    // Recupera tema salvo ou usa o padrão
    if (typeof window !== "undefined") {
      try {
        const savedTheme = localStorage.getItem(storageKey) as Theme
        if (savedTheme && ["light", "dark", "system"].includes(savedTheme)) {
          setThemeState(savedTheme)
        } else {
          setThemeState(defaultTheme)
        }
      } catch (error) {
        console.error("Erro ao ler tema do localStorage:", error)
        setThemeState(defaultTheme)
      }
    } else {
      // Durante SSR, usa o tema padrão
      setThemeState(defaultTheme)
    }
  }, [defaultTheme, storageKey])

  const resolvedTheme = React.useMemo(() => {
    if (!mounted) return "light" // Fallback durante SSR
    
    if (theme === "system") {
      if (typeof window !== "undefined") {
        return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
      }
      return "light"
    }
    return theme || "light"
  }, [theme, mounted])

  useEffect(() => {
    if (!mounted || !theme) return

    // Aplica tema ao documento
    const root = document.documentElement
    root.classList.remove("light", "dark")
    
    if (resolvedTheme === "dark") {
      root.classList.add("dark")
    } else {
      root.classList.add("light")
    }

    // Salva no localStorage
    if (typeof window !== "undefined" && theme) {
      try {
        localStorage.setItem(storageKey, theme)
      } catch (error) {
        console.error("Erro ao salvar tema no localStorage:", error)
      }
    }
  }, [theme, resolvedTheme, mounted, storageKey])

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light"
    setThemeState(newTheme)
  }

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme)
  }

  // Fornece valores padrão durante SSR/hidratação
  const contextValue = React.useMemo(() => ({
    theme: theme || defaultTheme,
    toggleTheme,
    setTheme,
    resolvedTheme: resolvedTheme || "light"
  }), [theme, defaultTheme, resolvedTheme])

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    // Fallback para desenvolvimento em vez de quebrar
    if (process.env.NODE_ENV === "development") {
      console.warn("useTheme chamado fora de ThemeProvider. Retornando tema padrão.")
      return {
        theme: "light" as Theme,
        toggleTheme: () => {},
        setTheme: () => {},
        resolvedTheme: "light" as "light" | "dark"
      }
    }
    throw new Error("useTheme must be used within ThemeProvider")
  }
  return context
}