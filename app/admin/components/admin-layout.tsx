// "use client"

// import { useEffect, useState } from "react"
// import { useRouter, usePathname } from "next/navigation"
// import { useAuth } from "@/context/auth-context"
// import { useTheme } from "next-themes"
// import { Loading } from "@/components/loading"
// import { 
//   Sidebar, 
//   SidebarContent, 
//   SidebarHeader, 
//   SidebarMenu, 
//   SidebarMenuItem, 
//   SidebarMenuButton 
// } from "@/components/ui/sidebar"
// import { 
//   LayoutDashboard, 
//   Users, 
//   Package, 
//   ShoppingCart, 
//   BarChart3, 
//   Settings, 
//   LogOut, 
//   Tag,
//   Menu,
//   X,
//   Bell,
//   Search,
//   ChevronDown,
//   User
// } from "lucide-react"
// import { Button } from "@/components/ui/button"
// import { Input } from "@/components/ui/input"
// import { Badge } from "@/components/ui/badge"
// import { 
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuLabel,
//   DropdownMenuSeparator,
//   DropdownMenuTrigger,
// } from "@/components/ui/dropdown-menu"
// import { cn } from "@/lib/utils"

// export default function AdminLayout({ children }: { children: React.ReactNode }) {
//   const { user, loading, isUserAdmin, logout } = useAuth()
//   const { theme, setTheme } = useTheme()
//   const [sidebarOpen, setSidebarOpen] = useState(false)
//   const [mounted, setMounted] = useState(false)
  
//   const router = useRouter()
//   const pathname = usePathname()

//   // Garantir que o componente está montado para evitar hydration mismatch
//   useEffect(() => {
//     setMounted(true)
//   }, [])

//   // Proteção de rota
//   useEffect(() => {
//     if (!loading && !user) {
//       router.push("/auth/signin")
//       return
//     }
    
//     if (!loading && user && !isUserAdmin) {
//       router.push("/")
//     }
//   }, [user, loading, isUserAdmin, router])

//   // Fechar sidebar em mobile ao mudar de rota
//   useEffect(() => {
//     setSidebarOpen(false)
//   }, [pathname])

//   // Evitar renderização até o carregamento
//   if (!mounted || loading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-background">
//         <Loading />
//       </div>
//     )
//   }

//   // Redirecionamento ocorrerá no useEffect, mas renderizamos loading enquanto isso
//   if (!user || !isUserAdmin) {
//     return <Loading />
//   }

//   // Nome da página atual baseada na rota
//   const getPageTitle = () => {
//     const routeMap: Record<string, string> = {
//       "/admin/dashboard": "Dashboard",
//       "/admin": "Dashboard",
//       "/admin/users": "Usuários",
//       "/admin/products": "Produtos", 
//       "/admin/orders": "Pedidos",
//       "/admin/coupons": "Cupons",
//       "/admin/analytics": "Analytics",
//       "/admin/settings": "Configurações",
//     }
    
//     // Verifica subrotas também
//     if (pathname.startsWith("/admin/users")) return "Usuários"
//     if (pathname.startsWith("/admin/products")) return "Produtos"
//     if (pathname.startsWith("/admin/orders")) return "Pedidos"
//     if (pathname.startsWith("/admin/coupons")) return "Cupons"
//     if (pathname.startsWith("/admin/analytics")) return "Analytics"
//     if (pathname.startsWith("/admin/settings")) return "Configurações"
    
//     return routeMap[pathname] || "Admin"
//   }

//   // Itens do menu
//   const menuItems = [
//     { path: "/admin/dashboard", icon: LayoutDashboard, label: "Dashboard" },
//     { path: "/admin/users", icon: Users, label: "Usuários" },
//     { path: "/admin/products", icon: Package, label: "Produtos" },
//     { path: "/admin/orders", icon: ShoppingCart, label: "Pedidos" },
//     { path: "/admin/coupons", icon: Tag, label: "Cupons" },
//     { path: "/admin/analytics", icon: BarChart3, label: "Analytics" },
//     { path: "/admin/settings", icon: Settings, label: "Configurações" },
//   ]

//   return (
//     <div className="min-h-screen bg-background text-foreground">
//       {/* Header Fixo */}
//       <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
//         <div className="container mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
//           {/* Logo e Botão Mobile */}
//           <div className="flex items-center gap-4">
//             <Button
//               variant="ghost"
//               size="icon"
//               className="md:hidden"
//               onClick={() => setSidebarOpen(!sidebarOpen)}
//             >
//               {sidebarOpen ? (
//                 <X className="h-5 w-5" />
//               ) : (
//                 <Menu className="h-5 w-5" />
//               )}
//             </Button>
            
//             <div className="flex items-center gap-3">
//               <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
//                 <span className="text-white font-bold text-sm">EQ</span>
//               </div>
//               <div className="hidden md:block">
//                 <p className="font-bold text-sm leading-none">euquefiz</p>
//                 <p className="text-xs text-muted-foreground">Admin Panel</p>
//               </div>
//             </div>
//           </div>

//           {/* Título da Página (Central) */}
//           <div className="flex-1 px-4">
//             <h1 className="text-lg md:text-xl font-semibold truncate text-center md:text-left">
//               {getPageTitle()}
//             </h1>
//           </div>

//           {/* Ações do Header */}
//           <div className="flex items-center gap-2 md:gap-4">
//             {/* Busca (Desktop) */}
//             <div className="hidden md:block relative">
//               <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
//               <Input
//                 placeholder="Buscar..."
//                 className="pl-9 w-[200px] lg:w-[300px]"
//               />
//             </div>

//             {/* Notificações */}
//             <Button variant="ghost" size="icon" className="relative">
//               <Bell className="h-5 w-5" />
//               <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs">
//                 3
//               </Badge>
//             </Button>

//             {/* Perfil do Usuário */}
//             <DropdownMenu>
//               <DropdownMenuTrigger asChild>
//                 <Button variant="ghost" className="gap-2">
//                   <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
//                     <User className="h-4 w-4 text-primary" />
//                   </div>
//                   <div className="hidden lg:block text-left">
//                     <p className="text-sm font-medium leading-none truncate max-w-[120px]">
//                       {user.nome?.split(" ")[0] || "Admin"}
//                     </p>
//                     <p className="text-xs text-muted-foreground truncate max-w-[120px]">
//                       {user.email}
//                     </p>
//                   </div>
//                   <ChevronDown className="h-4 w-4 hidden lg:block" />
//                 </Button>
//               </DropdownMenuTrigger>
//               <DropdownMenuContent align="end" className="w-56">
//                 <DropdownMenuLabel>
//                   <div className="flex flex-col space-y-1">
//                     <p className="text-sm font-medium">{user.nome}</p>
//                     <p className="text-xs text-muted-foreground">{user.email}</p>
//                   </div>
//                 </DropdownMenuLabel>
//                 <DropdownMenuSeparator />
                
//                 {/* Tema */}
//                 <DropdownMenuLabel className="text-xs text-muted-foreground">
//                   Tema
//                 </DropdownMenuLabel>
//                 <div className="flex gap-1 px-2 py-1.5">
//                   <Button
//                     variant={theme === "light" ? "default" : "outline"}
//                     size="sm"
//                     className="flex-1"
//                     onClick={() => setTheme("light")}
//                   >
//                     Claro
//                   </Button>
//                   <Button
//                     variant={theme === "dark" ? "default" : "outline"}
//                     size="sm"
//                     className="flex-1"
//                     onClick={() => setTheme("dark")}
//                   >
//                     Escuro
//                   </Button>
//                   <Button
//                     variant={theme === "system" ? "default" : "outline"}
//                     size="sm"
//                     className="flex-1"
//                     onClick={() => setTheme("system")}
//                   >
//                     Sistema
//                   </Button>
//                 </div>
                
//                 <DropdownMenuSeparator />
                
//                 <DropdownMenuItem onClick={() => router.push("/admin/settings")}>
//                   <Settings className="h-4 w-4 mr-2" />
//                   Configurações
//                 </DropdownMenuItem>
                
//                 <DropdownMenuItem 
//                   className="text-destructive focus:text-destructive"
//                   onClick={() => {
//                     if (confirm("Deseja sair?")) {
//                       logout()
//                     }
//                   }}
//                 >
//                   <LogOut className="h-4 w-4 mr-2" />
//                   Sair
//                 </DropdownMenuItem>
//               </DropdownMenuContent>
//             </DropdownMenu>
//           </div>
//         </div>
//       </header>

//       <div className="flex">
//         {/* Sidebar - Responsiva */}
//         <Sidebar 
//           className={cn(
//             "fixed md:static inset-y-0 left-0 z-30 w-64 transform transition-transform duration-200 ease-in-out md:translate-x-0 border-r",
//             sidebarOpen ? "translate-x-0" : "-translate-x-full"
//           )}
//         >
//           <SidebarHeader className="hidden md:flex px-6 py-4">
//             <div className="flex items-center gap-3">
//               <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
//                 <span className="text-white font-bold text-sm">EQ</span>
//               </div>
//               <div>
//                 <p className="font-bold text-sm">euquefiz</p>
//                 <p className="text-xs text-muted-foreground">Admin Panel</p>
//               </div>
//             </div>
//           </SidebarHeader>
          
//           <SidebarContent className="px-4">
//             <SidebarMenu>
//               {menuItems.map((item) => {
//                 const Icon = item.icon
//                 const isActive = pathname === item.path || 
//                   (item.path !== "/admin/dashboard" && pathname.startsWith(item.path))
                
//                 return (
//                   <SidebarMenuItem key={item.path}>
//                     <SidebarMenuButton 
//                       isActive={isActive}
//                       onClick={() => router.push(item.path)}
//                       className="px-4 py-3 rounded-lg"
//                     >
//                       <Icon className="h-5 w-5" />
//                       <span className="ml-3">{item.label}</span>
//                     </SidebarMenuButton>
//                   </SidebarMenuItem>
//                 )
//               })}
//             </SidebarMenu>
//           </SidebarContent>
//         </Sidebar>

//         {/* Overlay para mobile */}
//         {sidebarOpen && (
//           <div 
//             className="fixed inset-0 z-20 bg-black/50 md:hidden"
//             onClick={() => setSidebarOpen(false)}
//           />
//         )}

//         {/* Conteúdo Principal - Responsivo */}
//         <main className="flex-1 p-4 md:p-6 lg:p-8 min-h-[calc(100vh-4rem)]">
//           {/* Container responsivo para os componentes */}
//           <div className="max-w-7xl mx-auto">
//             {children}
//           </div>
//         </main>
//       </div>
//     </div>
//   )
// }