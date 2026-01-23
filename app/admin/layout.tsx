"use client"

import { useEffect, useState, useMemo } from "react"
import { useRouter, usePathname } from "next/navigation"
import { useAuth } from "@/context/auth-context"
import { useTheme } from "@/components/theme-provider"
import { Loading } from "../admin/components/loading"

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar"

import {
  LayoutDashboard,
  Users,
  Package,
  ShoppingCart,
  BarChart3,
  Settings,
  LogOut,
  Tag,
  Bell,
  Search,
  ChevronDown,
  User,
  Sun,
  Moon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, isUserAdmin, logout } = useAuth()
  const { setTheme, resolvedTheme } = useTheme()
  const router = useRouter()
  const pathname = usePathname()

  const [mounted, setMounted] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [search, setSearch] = useState("")

  useEffect(() => setMounted(true), [])

  useEffect(() => {
    if (!loading && (!user || !isUserAdmin)) {
      router.replace("/")
    }
  }, [user, loading, isUserAdmin, router])

  const menuItems = useMemo(
    () => [
      { path: "/admin/dashboard", icon: LayoutDashboard, label: "Dashboard" },
      { path: "/admin/users", icon: Users, label: "Usuários" },
      { path: "/admin/products", icon: Package, label: "Produtos" },
      { path: "/admin/orders", icon: ShoppingCart, label: "Pedidos" },
      { path: "/admin/coupons", icon: Tag, label: "Cupons" },
      { path: "/admin/analytics", icon: BarChart3, label: "Analytics" },
      { path: "/admin/settings", icon: Settings, label: "Configurações" },
    ],
    []
  )

  if (!mounted || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading message="Carregando produtos..." />
      </div>
    )
  }

  return (
    <SidebarProvider open={sidebarOpen} onOpenChange={setSidebarOpen}>
      <div className="min-h-screen flex bg-background">

        <Sidebar collapsible="icon" className="border-r">
          <SidebarHeader className={cn(
            "py-4",
            sidebarOpen ? "px-6" : "px-3" // Padding lateral reduzido quando fechado
          )}>
            <div className={cn(
              "flex items-center",
              sidebarOpen ? "gap-3" : "justify-center" // Alinhamento diferente para cada estado
            )}>
              {/* LOGO - Alinhamento perfeito com ícones */}

              <div className={cn("flex items-center justify-center rounded-md bg-background/80 font-bold", sidebarOpen ? "h-9 w-9" : "h-6 w-10")}> <span className={cn("leading-none", sidebarOpen ? "text-[var(--sidebar-ring)] opacity-50" : "text-sm")}> EQ </span> </div>

              {/* Texto - só aparece quando aberto */}
              {sidebarOpen && (
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-sm truncate">euquefiz</p>
                  <p className="text-xs text-muted-foreground truncate">Admin</p>
                </div>
              )}
            </div>
          </SidebarHeader>

          <SidebarContent className="p-2">
            <SidebarMenu className="space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon
                const isActive = pathname.startsWith(item.path)

                return (
                  <Button
                    key={item.path}
                    variant={isActive ? "secondary" : "ghost"}
                    className={cn(
                      "w-full justify-start gap-3",
                      !sidebarOpen && "justify-center px-0" // Ícones centralizados
                    )}
                    onClick={() => router.push(item.path)}
                  >
                    {/* Ícone com tamanho consistente */}
                    <div className={cn(
                      "flex items-center justify-center",
                      sidebarOpen ? "w-5 h-5" : "w-6 h-6" // Tamanho ajustado
                    )}>
                      <Icon className={cn(
                        sidebarOpen ? "h-5 w-5" : "h-6 w-6" // Maior quando fechado para melhor visibilidade
                      )} />
                    </div>

                    {sidebarOpen && (
                      <span className="text-sm truncate">{item.label}</span>
                    )}
                  </Button>
                )
              })}
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>

        {/* CONTEÚDO DAS PÁGINAS */}
        <SidebarInset className="flex-1">
          {/* HEADER */}
          <header className="sticky top-0 z-40 h-16 flex items-center justify-between border-b bg-background px-4">
            <div className="flex items-center gap-2">
              <SidebarTrigger />
              <div className="relative hidden md:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar menu..."
                  className="pl-9 w-64"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <Bell className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>Nenhuma notificação</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="gap-2">
                    <div className="flex flex-col items-end">
                      <User className="h-4 w-4" />
                    </div>
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {user?.nome || 'Administrador'}
                      </p>
                      <p className="text-xs leading-none text-muted-foreground truncate">
                        {user?.email || 'admin@exemplo.com'}
                      </p>
                    </div>
                  </DropdownMenuLabel>

                  <DropdownMenuSeparator />

                  <DropdownMenuItem
                    onClick={() => setTheme("light")}
                    className={resolvedTheme === "light" ? "bg-muted" : ""}
                  >
                    <Sun className="mr-2 h-4 w-4" />
                    <span>Tema Claro</span>
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    onClick={() => setTheme("dark")}
                    className={resolvedTheme === "dark" ? "bg-muted" : ""}
                  >
                    <Moon className="mr-2 h-4 w-4" />
                    <span>Tema Escuro</span>
                  </DropdownMenuItem>

                  <DropdownMenuSeparator />

                  <DropdownMenuItem
                    onClick={logout}
                    className="text-destructive focus:text-destructive"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Sair</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>

          <main className="p-6 max-w-7xl mx-auto">{children}</main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}
