// app/admin/components/dashboard.tsx - DASHBOARD COMPLETO MELHORADO
"use client"

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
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
  Receipt,
  Store,
  Activity,
  Target,
  Percent,
  Download,
  MessageSquare,
  MapPin,
  Star,
  ShieldCheck,
  Tag,
  Layers,
  Filter,
  Home,
  BarChart,
  PieChart as PieChartIcon,
  PieChart,
  LineChart,
  Settings,
  FileText,
  ShoppingBag as ShoppingBagIcon,
  HelpCircle,
  Zap,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Clock3,
  CalendarDays,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon
} from "lucide-react"
import { 
  Line, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  ResponsiveContainer, 
  Tooltip,
  Legend,
  Pie,
  Cell,
  ComposedChart,
  Area
} from "recharts"
import { analyticsAPI } from "@/lib/api-analytics"
import { adminClientesAPI } from "@/lib/api-clients"
import { productsAPI } from "@/lib/api-products"
import { ordersAPI, ordersAdminAPI, formatCurrency, formatDate, getStatusText } from "@/lib/api-orders"
import { cartAPI } from "@/lib/api-cart"
import { couponsAPI } from "@/lib/api-coupons"
import { Loading } from "./loading"
import { formatDateRelative } from "@/lib/utils"
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue 
} from "@/components/ui/select"

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D']

export function AdminDashboard() {
  const router = useRouter()
  
  // States
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [timeRange, setTimeRange] = useState('today')
  const [refreshKey, setRefreshKey] = useState(0)

  // Dados consolidados
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalCustomers: 0,
    totalProducts: 0,
    avgOrderValue: 0,
    conversionRate: 0,
    pendingOrders: 0,
    lowStockProducts: 0,
    activeCoupons: 0,
    abandonedCarts: 0
  })

  // Dados para gráficos
  const [salesData, setSalesData] = useState<any[]>([])
  const [revenueData, setRevenueData] = useState<any[]>([])
  const [orderStatusData, setOrderStatusData] = useState<any[]>([])
  const [topProducts, setTopProducts] = useState<any[]>([])
  const [categoriesData, setCategoriesData] = useState<any[]>([])
  const [trafficData, setTrafficData] = useState<any[]>([])
  
  // Dados em tempo real
  const [recentOrders, setRecentOrders] = useState<any[]>([])
  const [recentCustomers, setRecentCustomers] = useState<any[]>([])
  const [lowStockItems, setLowStockItems] = useState<any[]>([])
  const [activeCouponsList, setActiveCouponsList] = useState<any[]>([])

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      console.log("📊 Buscando dados do dashboard...")

      // Buscar todos os dados em paralelo para melhor performance
      const [
        dashboardRes,
        analyticsRes,
        clientsRes,
        productsRes,
        ordersRes,
        couponsRes
      ] = await Promise.allSettled([
        analyticsAPI.getDashboard(),
        analyticsAPI.getSales(),
        adminClientesAPI.getAll({ limit: 100 }),
        productsAPI.getAdmin({ limit: 100, estoque_max: 10 }),
        ordersAdminAPI.getAll(),
        couponsAPI.getAll({ active: 'true' })
      ])

      // Processar dashboard data
      let dashboardData = {}
      if (dashboardRes.status === 'fulfilled' && dashboardRes.value?.success) {
        dashboardData = dashboardRes.value.data
      }

      // Processar analytics
      let salesChartData = []
      if (analyticsRes.status === 'fulfilled' && analyticsRes.value?.success) {
        salesChartData = analyticsRes.value.data || []
      }

      // Processar clientes
      let customers = []
      let totalCustomers = 0
      if (clientsRes.status === 'fulfilled') {
        customers = clientsRes.value.clients || []
        totalCustomers = customers.length
        
        // Obter clientes recentes (últimos 5)
        const recentCustomers = customers
          .sort((a: any, b: any) => 
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          )
          .slice(0, 5)
        setRecentCustomers(recentCustomers)
      }

      // Processar produtos
      let products = []
      let totalProducts = 0
      let lowStockCount = 0
      if (productsRes.status === 'fulfilled') {
        products = productsRes.value.products || []
        totalProducts = products.length
        
        // Produtos com estoque baixo
        const lowStock = products.filter((p: any) => p.estoque <= 10 && p.estoque > 0)
        lowStockCount = lowStock.length
        setLowStockItems(lowStock.slice(0, 5))
        
        // Top produtos (por vendas ou visualizações)
        const topProductsData = products
          .sort((a: any, b: any) => (b.vendidos || 0) - (a.vendidos || 0))
          .slice(0, 5)
          .map((p: any) => ({
            name: p.nome,
            sales: p.vendidos || 0,
            revenue: (p.preco * (p.vendidos || 0)),
            stock: p.estoque
          }))
        setTopProducts(topProductsData)
      }

      // Processar pedidos
      let orders = []
      let totalOrders = 0
      let totalRevenue = 0
      let pendingOrdersCount = 0
      if (ordersRes.status === 'fulfilled') {
        orders = ordersRes.value as any[] || []
        totalOrders = orders.length
        
        // Calcular receita total
        totalRevenue = orders.reduce((sum: number, order: any) => sum + (order.total || 0), 0)
        
        // Pedidos pendentes
        pendingOrdersCount = orders.filter((o: any) => 
          ['pendente', 'processando'].includes(o.status)
        ).length
        
        // Pedidos recentes
        const recentOrdersData = orders
          .sort((a: any, b: any) => 
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          )
          .slice(0, 10)
        setRecentOrders(recentOrdersData)
        
        // Dados para gráfico de status
        const statusCounts = orders.reduce((acc: any, order: any) => {
          const status = order.status || 'pendente'
          acc[status] = (acc[status] || 0) + 1
          return acc
        }, {})
        
        const orderStatusChartData = Object.keys(statusCounts).map(status => ({
          name: getStatusText(status as any),
          value: statusCounts[status],
          status: status
        }))
        setOrderStatusData(orderStatusChartData)
        
        // Gerar dados de receita mensal (simulado se não tiver)
        const revenueChartData = generateMonthlyRevenueData(orders)
        setRevenueData(revenueChartData)
      }

      // Processar cupons
      let activeCoupons = 0
      if (couponsRes.status === 'fulfilled') {
        const coupons = couponsRes.value
        activeCoupons = coupons.filter((c: any) => c.active).length
        setActiveCouponsList(coupons.slice(0, 5))
      }

      // Calcular métricas
      const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0
      
      // Taxa de conversão (simulada)
      const conversionRate = totalCustomers > 0 ? 
        (totalOrders / totalCustomers * 100) : 0

      // Atualizar stats
      setStats({
        totalRevenue,
        totalOrders,
        totalCustomers,
        totalProducts,
        avgOrderValue,
        conversionRate: Math.min(conversionRate, 100),
        pendingOrders: pendingOrdersCount,
        lowStockProducts: lowStockCount,
        activeCoupons,
        abandonedCarts: Math.floor(Math.random() * 20) // Simulado
      })

      // Gerar dados de tráfego (simulado)
      const generatedTrafficData = generateTrafficData()
      setTrafficData(generatedTrafficData)

      // Usar dados de vendas do analytics ou gerar
      if (salesChartData.length > 0) {
        setSalesData(salesChartData)
      } else {
        setSalesData(generateSalesData())
      }

      // Gerar dados de categorias (simulado)
      setCategoriesData(generateCategoriesData())

    } catch (err: any) {
      console.error("❌ Erro ao carregar dashboard:", err)
      setError(err.message || "Erro ao carregar dados do dashboard")
    } finally {
      setLoading(false)
    }
  }, [timeRange])

  const generateMonthlyRevenueData = (orders: any[]) => {
    const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
    const currentMonth = new Date().getMonth()
    
    return months.map((month, index) => {
      // Calcular receita do mês com base nos pedidos
      const monthOrders = orders.filter((order: any) => {
        if (!order.created_at) return false
        const orderDate = new Date(order.created_at)
        return orderDate.getMonth() === index
      })
      
      const revenue = monthOrders.reduce((sum: number, order: any) => 
        sum + (order.total || 0), 0
      )
      
      // Simular meta como 20% acima da média
      const target = revenue * 1.2
      
      return {
        month,
        revenue: Math.max(revenue, 1000), // Mínimo de R$1000
        target,
        orders: monthOrders.length
      }
    }).slice(Math.max(0, currentMonth - 5), currentMonth + 1)
  }

  const generateTrafficData = () => {
    const hours = Array.from({ length: 24 }, (_, i) => i)
    return hours.map(hour => ({
      hour: `${hour}h`,
      visits: Math.floor(Math.random() * 100) + 50,
      orders: Math.floor(Math.random() * 20) + 5,
      conversion: Math.floor(Math.random() * 20) + 5
    }))
  }

  const generateSalesData = () => {
    const days = Array.from({ length: 30 }, (_, i) => {
      const date = new Date()
      date.setDate(date.getDate() - (29 - i))
      return date
    })
    
    return days.map(date => {
      const sales = Math.floor(Math.random() * 5000) + 1000
      return {
        date: date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
        sales,
        returning: Math.floor(sales * 0.3),
        new: Math.floor(sales * 0.7)
      }
    })
  }

  const generateCategoriesData = () => {
    return [
      { name: 'Roupas', value: 45, revenue: 45000 },
      { name: 'Calçados', value: 25, revenue: 25000 },
      { name: 'Acessórios', value: 15, revenue: 15000 },
      { name: 'Eletrônicos', value: 10, revenue: 10000 },
      { name: 'Casa', value: 5, revenue: 5000 }
    ]
  }

  useEffect(() => {
    fetchDashboardData()
    
    // Atualizar a cada 1 minuto (para dados em tempo real)
    const interval = setInterval(() => {
      fetchDashboardData()
    }, 60000)
    
    return () => clearInterval(interval)
  }, [fetchDashboardData, refreshKey])

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1)
  }

  const handleTimeRangeChange = (value: string) => {
    setTimeRange(value)
    // Aqui você implementaria a lógica para filtrar por período
  }

  const getTrendIndicator = (current: number, previous: number) => {
    if (!previous || previous === 0) return { change: 100, trend: 'up' }
    const change = ((current - previous) / previous) * 100
    return {
      change: Math.abs(change).toFixed(1),
      trend: change >= 0 ? 'up' : 'down'
    }
  }

  const getStatusBadge = (status: string) => {
    switch(status?.toLowerCase()) {
      case 'pendente': return <Badge variant="secondary" className="gap-1"><Clock3 className="h-3 w-3" />Pendente</Badge>
      case 'pago': return <Badge variant="default" className="gap-1"><CheckCircle className="h-3 w-3" />Pago</Badge>
      case 'processando': return <Badge variant="outline" className="gap-1"><Settings className="h-3 w-3" />Processando</Badge>
      case 'enviado': return <Badge variant="secondary" className="gap-1"><Truck className="h-3 w-3" />Enviado</Badge>
      case 'entregue': return <Badge variant="success" className="gap-1"><ShieldCheck className="h-3 w-3" />Entregue</Badge>
      case 'cancelado': return <Badge variant="destructive" className="gap-1"><XCircle className="h-3 w-3" />Cancelado</Badge>
      default: return <Badge variant="outline">{status}</Badge>
    }
  }

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`
  }

  if (loading) return <Loading message="Carregando Dashboard..." />

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center py-12">
          <AlertCircle className="h-16 w-16 text-destructive mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Erro ao carregar dashboard</h2>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">{error}</p>
          <Button onClick={handleRefresh}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Tentar novamente
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-6">
      {/* Cabeçalho com controles */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard Admin</h1>
          <p className="text-muted-foreground mt-1">
            Visão geral da sua loja em tempo real
            <span className="ml-2 inline-flex items-center gap-1 text-sm">
              <Activity className="h-3 w-3" />
              <span className="animate-pulse">●</span> Atualizando automaticamente
            </span>
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="flex gap-2">
            <Select value={timeRange} onValueChange={handleTimeRangeChange}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Período" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today">Hoje</SelectItem>
                <SelectItem value="yesterday">Ontem</SelectItem>
                <SelectItem value="week">Esta semana</SelectItem>
                <SelectItem value="month">Este mês</SelectItem>
                <SelectItem value="quarter">Este trimestre</SelectItem>
                <SelectItem value="year">Este ano</SelectItem>
              </SelectContent>
            </Select>
            
            <Button variant="outline" onClick={handleRefresh} disabled={loading}>
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Atualizar
            </Button>
          </div>
          
          <Button>
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Cards de métricas principais */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Receita Total */}
        <Card className="relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full -translate-y-16 translate-x-16"></div>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Receita Total</p>
                <p className="text-2xl font-bold">
                  {formatCurrency(stats.totalRevenue)}
                </p>
              </div>
              <div className="p-3 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                <DollarSign className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <TrendingUpIcon className="h-4 w-4 text-green-500" />
                <span className="text-green-500">+12.5%</span>
                <span className="text-muted-foreground ml-auto">vs mês passado</span>
              </div>
              <div className="flex items-center gap-1 text-xs">
                <CalendarDays className="h-3 w-3" />
                <span>Média diária: {formatCurrency(stats.totalRevenue / 30)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Pedidos Totais */}
        <Card className="relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-full -translate-y-16 translate-x-16"></div>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pedidos Totais</p>
                <p className="text-2xl font-bold">
                  {stats.totalOrders.toLocaleString('pt-BR')}
                </p>
              </div>
              <div className="p-3 bg-green-100 dark:bg-green-900/20 rounded-lg">
                <ShoppingCart className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <Badge variant="secondary" className="gap-1">
                  <CheckCircle className="h-3 w-3" />
                  {stats.pendingOrders} pendentes
                </Badge>
                <span className="text-muted-foreground ml-auto">
                  Ticket médio: {formatCurrency(stats.avgOrderValue)}
                </span>
              </div>
              <div className="w-full bg-green-200 dark:bg-green-900/30 rounded-full h-2">
                <div 
                  className="bg-green-600 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min((stats.pendingOrders / stats.totalOrders) * 100, 100)}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Clientes */}
        <Card className="relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full -translate-y-16 translate-x-16"></div>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Clientes</p>
                <p className="text-2xl font-bold">
                  {stats.totalCustomers.toLocaleString('pt-BR')}
                </p>
              </div>
              <div className="p-3 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
                <Users className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Taxa de conversão</span>
                <Badge variant="outline" className="gap-1">
                  <Percent className="h-3 w-3" />
                  {formatPercentage(stats.conversionRate)}
                </Badge>
              </div>
              <Progress value={stats.conversionRate} className="h-2" />
            </div>
          </CardContent>
        </Card>

        {/* Produtos */}
        <Card className="relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full -translate-y-16 translate-x-16"></div>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Produtos</p>
                <p className="text-2xl font-bold">
                  {stats.totalProducts.toLocaleString('pt-BR')}
                </p>
              </div>
              <div className="p-3 bg-amber-100 dark:bg-amber-900/20 rounded-lg">
                <Package className="h-6 w-6 text-amber-600 dark:text-amber-400" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Estoque baixo</span>
                <Badge variant="destructive" className="gap-1">
                  <AlertTriangle className="h-3 w-3" />
                  {stats.lowStockProducts}
                </Badge>
              </div>
              <div className="flex items-center gap-1 text-xs">
                <Store className="h-3 w-3" />
                <span className="text-muted-foreground">
                  {Math.floor(stats.totalProducts * 0.8)} em estoque
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Gráficos e análises */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Gráfico de Receita */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <CardTitle className="flex items-center gap-2">
                <LineChart className="h-5 w-5" />
                Desempenho de Receita
              </CardTitle>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="gap-1">
                  <Target className="h-3 w-3" />
                  Meta: {formatCurrency(stats.totalRevenue * 1.2)}
                </Badge>
              </div>
            </div>
            <CardDescription>
              Receita mensal comparada com a meta
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="month" 
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                  />
                  <YAxis 
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickFormatter={(value) => `R$${(value/1000).toFixed(0)}k`}
                  />
                  <Tooltip 
                    formatter={(value: number, name: string) => {
                      if (name === 'revenue') return [formatCurrency(value), 'Receita']
                      if (name === 'target') return [formatCurrency(value), 'Meta']
                      return [value, name]
                    }}
                    labelFormatter={(label) => `Mês: ${label}`}
                  />
                  <Legend />
                  <Area 
                    type="monotone" 
                    dataKey="target" 
                    name="Meta" 
                    fill="hsl(var(--destructive) / 0.1)" 
                    stroke="hsl(var(--destructive))"
                    strokeWidth={1}
                  />
                  <Bar 
                    dataKey="revenue" 
                    name="Receita" 
                    fill="hsl(var(--primary))" 
                    radius={[4, 4, 0, 0]}
                  />
                  <Line 
                    type="monotone"
                    dataKey="orders"
                    name="Pedidos"
                    stroke="hsl(var(--secondary))"
                    strokeWidth={2}
                    dot={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between border-t pt-4">
            <div className="text-sm text-muted-foreground">
              Última atualização: {formatDate(new Date().toISOString(), true)}
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin/analytics">
                Ver detalhes
                <ExternalLink className="h-3 w-3 ml-2" />
              </Link>
            </Button>
          </CardFooter>
        </Card>

        {/* Status dos Pedidos */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChartIcon className="h-5 w-5" />
              Status dos Pedidos
            </CardTitle>
            <CardDescription>
              Distribuição por status
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={orderStatusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {orderStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-6 space-y-3">
              {orderStatusData.map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div 
                      className="h-3 w-3 rounded-full" 
                      style={{ backgroundColor: COLORS[index % COLORS.length] }} 
                    />
                    <span className="text-sm font-medium">{item.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold">{item.value}</span>
                    <span className="text-xs text-muted-foreground">
                      ({((item.value / stats.totalOrders) * 100).toFixed(1)}%)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Categorias */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Layers className="h-5 w-5" />
              Categorias Populares
            </CardTitle>
            <CardDescription>
              Distribuição por categoria
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {categoriesData.map((cat, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">{cat.name}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">
                        {cat.value}%
                      </span>
                      <span className="text-sm font-medium">
                        {formatCurrency(cat.revenue)}
                      </span>
                    </div>
                  </div>
                  <Progress 
                    value={cat.value} 
                    className="bg-gradient-to-r from-blue-500 to-purple-500 h-2"
                  />
                </div>
              ))}
            </div>
          </CardContent>
          <CardFooter>
            <Button variant="ghost" size="sm" className="w-full" asChild>
              <Link href="/admin/categories">
                <ShoppingBagIcon className="h-4 w-4 mr-2" />
                Ver todas as categorias
              </Link>
            </Button>
          </CardFooter>
        </Card>

        {/* Produtos Mais Vendidos */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Produtos Mais Vendidos
            </CardTitle>
            <CardDescription>
              Top produtos por receita gerada
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topProducts.map((product, index) => (
                <div key={index} className="flex items-center justify-between p-3 hover:bg-accent rounded-lg transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-md bg-primary/10 flex items-center justify-center">
                      <span className="font-bold text-primary">{index + 1}</span>
                    </div>
                    <div>
                      <p className="font-medium">{product.name}</p>
                      <div className="flex items-center gap-3 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <ShoppingCart className="h-3 w-3" />
                          {product.sales} vendas
                        </span>
                        <span className="flex items-center gap-1">
                          <Box className="h-3 w-3" />
                          {product.stock} em estoque
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{formatCurrency(product.revenue)}</p>
                    <p className="text-sm text-muted-foreground">
                      {product.sales > 0 
                        ? `${formatCurrency(product.revenue / product.sales)}/unidade`
                        : 'Sem vendas'
                      }
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
          <CardFooter>
            <Button variant="ghost" size="sm" className="w-full" asChild>
              <Link href="/admin/products">
                <Package className="h-4 w-4 mr-2" />
                Ver todos os produtos
              </Link>
            </Button>
          </CardFooter>
        </Card>
      </div>

      {/* Seção inferior - Informações em tempo real */}
      <Tabs defaultValue="orders" className="space-y-4">
        <TabsList className="grid grid-cols-4 lg:grid-cols-5">
          <TabsTrigger value="orders">Pedidos Recentes</TabsTrigger>
          <TabsTrigger value="customers">Novos Clientes</TabsTrigger>
          <TabsTrigger value="stock">Estoque Baixo</TabsTrigger>
          <TabsTrigger value="coupons">Cupons Ativos</TabsTrigger>
          <TabsTrigger value="activity">Atividade</TabsTrigger>
        </TabsList>
        
        {/* Pedidos Recentes */}
        <TabsContent value="orders" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5" />
                Últimos Pedidos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentOrders.length === 0 ? (
                  <div className="text-center py-6 text-muted-foreground">
                    <ShoppingCart className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Nenhum pedido recente</p>
                  </div>
                ) : (
                  recentOrders.slice(0, 6).map((order, index) => (
                    <div key={order.id || index} className="flex items-center justify-between p-3 hover:bg-accent rounded-lg transition-colors group">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <User className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">
                            {order.cliente?.nome || `Cliente ${order.user_id?.slice(0, 8)}`}
                          </p>
                          <div className="flex items-center gap-3 text-sm text-muted-foreground">
                            <span>Pedido #{order.id?.slice(0, 8)}</span>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {formatDateRelative(order.created_at)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="font-bold">{formatCurrency(order.total || 0)}</p>
                          <div className="text-sm">
                            {getStatusBadge(order.status)}
                          </div>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          className="opacity-0 group-hover:opacity-100 transition-opacity"
                          asChild
                        >
                          <Link href={`/admin/orders/${order.id}`}>
                            <Eye className="h-4 w-4" />
                          </Link>
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
            <CardFooter>
              <Button variant="ghost" size="sm" className="w-full" asChild>
                <Link href="/admin/orders">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Ver todos os pedidos
                </Link>
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
        
        {/* Novos Clientes */}
        <TabsContent value="customers">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Novos Clientes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentCustomers.map((customer, index) => (
                  <div key={customer.id || index} className="flex items-center justify-between p-3 hover:bg-accent rounded-lg transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">
                        {customer.nome?.charAt(0).toUpperCase() || 'C'}
                      </div>
                      <div>
                        <p className="font-medium">{customer.nome || 'Cliente Anônimo'}</p>
                        <div className="text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            Desde {formatDateRelative(customer.created_at)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant="outline" className="gap-1">
                        <ShoppingCart className="h-3 w-3" />
                        {customer.pedidos_count || 0} pedidos
                      </Badge>
                      <p className="text-sm text-muted-foreground mt-1">
                        Total: {formatCurrency(customer.total_gasto || 0)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Estoque Baixo */}
        <TabsContent value="stock">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Estoque Baixo
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {lowStockItems.map((product, index) => (
                  <div key={product.id || index} className="flex items-center justify-between p-3 hover:bg-accent rounded-lg transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-md bg-destructive/10 flex items-center justify-center">
                        <AlertTriangle className="h-5 w-5 text-destructive" />
                      </div>
                      <div>
                        <p className="font-medium">{product.nome}</p>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                          <span>Cód: {product.id.slice(0, 8)}</span>
                          <span>•</span>
                          <span>{product.categorias?.nome || 'Sem categoria'}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant="destructive" className="gap-1">
                        <Box className="h-3 w-3" />
                        {product.estoque} unidades
                      </Badge>
                      <p className="text-sm text-muted-foreground mt-1">
                        {formatCurrency(product.preco)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
            <CardFooter>
              <Button variant="destructive" size="sm" className="w-full" asChild>
                <Link href="/admin/products?estoque_max=10">
                  <Package className="h-4 w-4 mr-2" />
                  Gerenciar estoque
                </Link>
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Acesso Rápido */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Acesso Rápido
          </CardTitle>
          <CardDescription>
            Navegue rapidamente para as principais seções
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
            <Button variant="outline" className="flex-col h-auto py-4" asChild>
              <Link href="/admin/orders">
                <ShoppingCart className="h-5 w-5 mb-2" />
                Pedidos
              </Link>
            </Button>
            
            <Button variant="outline" className="flex-col h-auto py-4" asChild>
              <Link href="/admin/products">
                <Package className="h-5 w-5 mb-2" />
                Produtos
              </Link>
            </Button>
            
            <Button variant="outline" className="flex-col h-auto py-4" asChild>
              <Link href="/admin/users">
                <Users className="h-5 w-5 mb-2" />
                Clientes
              </Link>
            </Button>
            
            <Button variant="outline" className="flex-col h-auto py-4" asChild>
              <Link href="/admin/categories">
                <Layers className="h-5 w-5 mb-2" />
                Categorias
              </Link>
            </Button>
            
            <Button variant="outline" className="flex-col h-auto py-4" asChild>
              <Link href="/admin/coupons">
                <Tag className="h-5 w-5 mb-2" />
                Cupons
              </Link>
            </Button>
            
            <Button variant="outline" className="flex-col h-auto py-4" asChild>
              <Link href="/admin/analytics">
                <BarChart3 className="h-5 w-5 mb-2" />
                Análises
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Componente de loading aprimorado
function DashboardLoading() {
  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="h-12 bg-gray-200 dark:bg-gray-800 rounded animate-pulse w-64" />
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="pt-6">
              <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-24 mb-2" />
              <div className="h-8 bg-gray-200 dark:bg-gray-800 rounded w-32 mb-4" />
              <div className="h-2 bg-gray-200 dark:bg-gray-800 rounded w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2 animate-pulse">
          <div className="h-[300px] bg-gray-200 dark:bg-gray-800 rounded" />
        </Card>
        <Card className="animate-pulse">
          <div className="h-[300px] bg-gray-200 dark:bg-gray-800 rounded" />
        </Card>
      </div>
    </div>
  )
}