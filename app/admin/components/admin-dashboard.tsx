"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  DollarSign, 
  Users, 
  Package, 
  ShoppingCart, 
  TrendingUp, 
  TrendingDown,
  ArrowUpRight,
  ShoppingBag,
  BarChart3,
  Calendar,
  Clock,
  CreditCard,
  Truck,
  Eye,
  ExternalLink,
  RefreshCw,
  AlertCircle,
  User,
  Box,
  Receipt
} from "lucide-react"
import { 
  Line, 
  LineChart, 
  Bar, 
  BarChart, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  ResponsiveContainer, 
  Tooltip,
  Legend
} from "recharts"
import { analyticsAPI } from "@/lib/api-analytics"
import { Loading } from "./loading"

export function AdminDashboard() {
  const router = useRouter()
  
  // States
  const [dashboardData, setDashboardData] = useState<any>(null)
  const [salesData, setSalesData] = useState<any[]>([])
  const [trafficData, setTrafficData] = useState<any[]>([])
  const [categoriesData, setCategoriesData] = useState<any[]>([])
  const [recentOrders, setRecentOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)

      console.log("📊 Buscando dados do dashboard...")

      // Busca TODOS os dados em paralelo
      const [
        dashboardResponse,
        salesResponse,
        trafficResponse,
        categoriesResponse,
        recentOrdersResponse
      ] = await Promise.all([
        analyticsAPI.getDashboard(),
        analyticsAPI.getSales(),
        analyticsAPI.getTraffic(),
        analyticsAPI.getCategories(),
        analyticsAPI.getRecentOrders ? analyticsAPI.getRecentOrders() : Promise.resolve({ success: false, data: [] })
      ])

      console.log("📦 Dados recebidos:", {
        dashboard: dashboardResponse,
        sales: salesResponse,
        traffic: trafficResponse,
        categories: categoriesResponse,
        recentOrders: recentOrdersResponse
      })

      // Processa dados do dashboard
      if (dashboardResponse.success && dashboardResponse.data) {
        setDashboardData(dashboardResponse.data)
      }

      // Processa dados de vendas
      if (salesResponse.success && Array.isArray(salesResponse.data)) {
        setSalesData(salesResponse.data)
      }

      // Processa dados de tráfego
      if (trafficResponse.success && Array.isArray(trafficResponse.data)) {
        setTrafficData(trafficResponse.data)
      }

      // Processa dados de categorias
      if (categoriesResponse.success && Array.isArray(categoriesResponse.data)) {
        setCategoriesData(categoriesResponse.data.slice(0, 5))
      }

      // Processa pedidos recentes
      if (recentOrdersResponse.success && Array.isArray(recentOrdersResponse.data)) {
        setRecentOrders(recentOrdersResponse.data.slice(0, 5))
      }

    } catch (err: any) {
      console.error("❌ Erro ao carregar dashboard:", err)
      setError(err.message || "Erro ao carregar dados do dashboard")
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value || 0)
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return '-'
    try {
      return new Date(dateString).toLocaleDateString('pt-BR')
    } catch {
      return dateString
    }
  }

  const getStatusBadge = (status: string) => {
    switch(status?.toLowerCase()) {
      case 'pendente': return <Badge variant="secondary">Pendente</Badge>
      case 'pago': return <Badge variant="default">Pago</Badge>
      case 'processando': return <Badge variant="outline">Processando</Badge>
      case 'enviado': return <Badge variant="secondary">Enviado</Badge>
      case 'entregue': return <Badge variant="success">Entregue</Badge>
      case 'cancelado': return <Badge variant="destructive">Cancelado</Badge>
      default: return <Badge variant="outline">{status}</Badge>
    }
  }

  const calculateTrend = (current: number, previous: number) => {
    if (!previous || previous === 0) return { change: 100, trend: 'up' }
    const change = ((current - previous) / previous) * 100
    return {
      change: Math.abs(change).toFixed(1),
      trend: change >= 0 ? 'up' : 'down'
    }
  }

  if (loading) return <Loading />
  
  if (error) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center py-12">
          <AlertCircle className="h-16 w-16 text-destructive mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Erro ao carregar dashboard</h2>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">{error}</p>
          <Button onClick={fetchDashboardData}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Tentar novamente
          </Button>
        </div>
      </div>
    )
  }

  const metrics = dashboardData?.metrics || {}
  const recentSales = dashboardData?.recentSales || []
  const topCategories = dashboardData?.topCategories || []
  const hasSalesData = salesData.length > 0
  const hasTrafficData = trafficData.length > 0
  const hasCategoriesData = categoriesData.length > 0
  const hasRecentOrders = recentOrders.length > 0

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Cabeçalho */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Dashboard Admin</h1>
          <p className="text-muted-foreground">
            Visão geral em tempo real • Atualizado agora
          </p>
        </div>
        <Button variant="outline" onClick={fetchDashboardData}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Atualizar
        </Button>
      </div>

      {/* KPIs com Links */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Receita Total */}
        <Link href="/admin/analytics">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Receita Total</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(metrics.totalSales || 0)}
              </div>
              <div className="flex items-center gap-1 text-xs mt-2">
                <ArrowUpRight className="h-3 w-3 text-green-500" />
                <span className="text-green-500">{metrics.totalOrders || 0} pedidos</span>
              </div>
            </CardContent>
          </Card>
        </Link>

        {/* Clientes */}
        <Link href="/admin/users">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Clientes</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {metrics.totalCustomers?.toLocaleString('pt-BR') || 0}
              </div>
              <div className="flex items-center gap-1 text-xs mt-2">
                <User className="h-3 w-3 text-blue-500" />
                <span className="text-blue-500">
                  Conversão: {metrics.conversionRate || "0%"}
                </span>
              </div>
            </CardContent>
          </Card>
        </Link>

        {/* Pedidos */}
        <Link href="/admin/orders">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Pedidos</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {metrics.totalOrders?.toLocaleString('pt-BR') || 0}
              </div>
              <div className="flex items-center gap-1 text-xs mt-2">
                <Receipt className="h-3 w-3 text-purple-500" />
                <span className="text-purple-500">
                  Ticket médio: {formatCurrency(metrics.averageTicket || 0)}
                </span>
              </div>
            </CardContent>
          </Card>
        </Link>

        {/* Produtos */}
        <Link href="/admin/products">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Produtos</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {metrics.totalProducts?.toLocaleString('pt-BR') || 0}
              </div>
              <div className="flex items-center gap-1 text-xs mt-2">
                <Box className="h-3 w-3 text-amber-500" />
                <span className="text-amber-500">
                  {categoriesData.length} categorias ativas
                </span>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Gráficos e Dados */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Gráfico de Vendas */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Desempenho de Vendas
              </div>
              <Button variant="ghost" size="sm" onClick={() => router.push('/admin/analytics')}>
                Ver detalhes
                <ExternalLink className="h-3 w-3 ml-2" />
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!hasSalesData ? (
              <div className="text-center py-10 text-muted-foreground">
                <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-sm">Nenhum dado de vendas disponível</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={350}>
                <LineChart data={salesData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="month" 
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={12}
                  />
                  <YAxis 
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={12}
                    tickFormatter={(value) => `R$${value.toLocaleString('pt-BR')}`}
                  />
                  <Tooltip 
                    formatter={(value) => [`R$${Number(value).toLocaleString('pt-BR')}`, 'Valor']}
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="vendas" 
                    name="Vendas" 
                    stroke="hsl(220 70% 50%)" 
                    strokeWidth={2} 
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Categorias */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5" />
                Top Categorias
              </div>
              <Badge variant="outline">
                {categoriesData.length} categorias
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!hasCategoriesData ? (
              <div className="text-center py-10 text-muted-foreground">
                <ShoppingBag className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-sm">Nenhuma categoria encontrada</p>
              </div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={categoriesData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="category" 
                      fontSize={12}
                      angle={-45}
                      textAnchor="end"
                      height={60}
                    />
                    <YAxis fontSize={12} />
                    <Tooltip />
                    <Bar 
                      dataKey="value" 
                      name="Produtos" 
                      fill="hsl(var(--primary))" 
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
                <div className="mt-4 space-y-2">
                  {categoriesData.map((cat, index) => (
                    <div key={index} className="flex justify-between items-center text-sm">
                      <span className="font-medium">{cat.category}</span>
                      <span className="text-muted-foreground">{cat.value} produtos</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Tráfego */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Tráfego por Hora
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!hasTrafficData ? (
              <div className="text-center py-10 text-muted-foreground">
                <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-sm">Nenhum dado de tráfego</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={trafficData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="hour" 
                    fontSize={12}
                  />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Bar 
                    dataKey="visits" 
                    name="Visitas" 
                    fill="hsl(var(--primary))" 
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Pedidos Recentes */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5" />
                Pedidos Recentes
              </div>
              <Button variant="ghost" size="sm" onClick={() => router.push('/admin/orders')}>
                Ver todos
                <ExternalLink className="h-3 w-3 ml-2" />
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!hasRecentOrders ? (
              <div className="text-center py-10 text-muted-foreground">
                <ShoppingCart className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-sm">Nenhum pedido recente</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentOrders.map((order) => (
                  <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{order.customer}</p>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                          <span>{order.orderNumber}</span>
                          <span>•</span>
                          <span>{formatDate(order.date)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-bold">{formatCurrency(order.amount)}</p>
                        <div className="text-sm text-muted-foreground">
                          {getStatusBadge(order.status)}
                        </div>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => router.push(`/admin/orders/${order.id}`)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Vendas Recentes (7 dias) */}
        {recentSales.length > 0 && (
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Vendas dos Últimos 7 Dias
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-7 gap-4">
                {recentSales.map((day, index) => (
                  <div key={index} className="text-center p-4 border rounded-lg">
                    <div className="text-sm text-muted-foreground mb-2">{day.date}</div>
                    <div className="text-xl font-bold">
                      {formatCurrency(day.sales || 0)}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}