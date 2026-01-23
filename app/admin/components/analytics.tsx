"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  TrendingUp, 
  Users, 
  ShoppingBag, 
  DollarSign, 
  RefreshCw,
  Package,
  BarChart3,
  ShoppingCart,
  TrendingDown,
  Calendar
} from "lucide-react"
import {
  Line,
  LineChart,
  Bar,
  BarChart,
  Area,
  AreaChart,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts"
import { analyticsAPI } from "@/lib/api-analytics"
import { Loading } from "./loading"

export function Analytics() {
  const [dashboardData, setDashboardData] = useState<any>(null)
  const [salesData, setSalesData] = useState<any[]>([])
  const [categoryData, setCategoryData] = useState<any[]>([])
  const [trafficData, setTrafficData] = useState<any[]>([])
  const [topProducts, setTopProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchAnalyticsData()
  }, [])

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      console.log("📊 Buscando dados de analytics...")

      // Busca dados de todas as APIs de analytics
      const [
        dashboardResponse,
        salesResponse,
        trafficResponse,
        categoriesResponse,
        topProductsResponse
      ] = await Promise.all([
        analyticsAPI.getDashboard(),
        analyticsAPI.getSales(),  // Esta é a antiga getAnalytics
        analyticsAPI.getTraffic(),
        analyticsAPI.getCategories(),
        analyticsAPI.getTopProducts()
      ])

      console.log("📦 Dados recebidos:", {
        dashboard: dashboardResponse,
        sales: salesResponse,
        traffic: trafficResponse,
        categories: categoriesResponse,
        topProducts: topProductsResponse
      })

      // Processa dados do dashboard
      if (dashboardResponse.success && dashboardResponse.data) {
        setDashboardData(dashboardResponse.data)
      }

      // Processa dados de vendas
      if (salesResponse.success && Array.isArray(salesResponse.data)) {
        setSalesData(salesResponse.data)
      } else if (salesResponse.data && Array.isArray(salesResponse.data)) {
        setSalesData(salesResponse.data)
      } else {
        setSalesData([])
      }

      // Processa dados de tráfego
      if (trafficResponse.success && Array.isArray(trafficResponse.data)) {
        setTrafficData(trafficResponse.data)
      } else if (trafficResponse.data && Array.isArray(trafficResponse.data)) {
        setTrafficData(trafficResponse.data)
      } else {
        setTrafficData([])
      }

      // Processa dados de categorias
      if (categoriesResponse.success && Array.isArray(categoriesResponse.data)) {
        setCategoryData(categoriesResponse.data.slice(0, 5))
      } else if (categoriesResponse.data && Array.isArray(categoriesResponse.data)) {
        setCategoryData(categoriesResponse.data.slice(0, 5))
      } else {
        setCategoryData([])
      }

      // Processa produtos mais vendidos
      if (topProductsResponse.success && Array.isArray(topProductsResponse.data)) {
        setTopProducts(topProductsResponse.data.slice(0, 5))
      } else if (topProductsResponse.data && Array.isArray(topProductsResponse.data)) {
        setTopProducts(topProductsResponse.data.slice(0, 5))
      } else {
        setTopProducts([])
      }

    } catch (err: any) {
      console.error("❌ Erro ao carregar analytics:", err)
      setError(err.message || "Erro ao carregar dados analíticos")
      
      // Limpa dados em caso de erro
      setDashboardData(null)
      setSalesData([])
      setTrafficData([])
      setCategoryData([])
      setTopProducts([])
    } finally {
      setLoading(false)
    }
  }

  if (loading) return<Loading message="Carregando analytics..." />
  
  if (error) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center py-12">
          <TrendingDown className="h-16 w-16 text-destructive mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Erro ao carregar analytics</h2>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">{error}</p>
          <Button onClick={fetchAnalyticsData}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Tentar novamente
          </Button>
        </div>
      </div>
    )
  }

  // Verifica se tem dados
  const hasSalesData = salesData.length > 0
  const hasTrafficData = trafficData.length > 0
  const hasCategoryData = categoryData.length > 0
  const hasTopProducts = topProducts.length > 0

  // Calcula totais para KPIs
  const totalSales = dashboardData?.metrics?.totalSales || 0
  const averageTicket = dashboardData?.metrics?.averageTicket || 0
  const totalOrders = dashboardData?.metrics?.totalOrders || 0
  const totalCustomers = dashboardData?.metrics?.totalCustomers || 0
  const totalProductsCount = dashboardData?.metrics?.totalProducts || 0
  const conversionRate = dashboardData?.metrics?.conversionRate || "0%"

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Dashboard Analytics</h1>
          <p className="text-muted-foreground">Análises em tempo real do seu e-commerce</p>
        </div>
        <Button variant="outline" onClick={fetchAnalyticsData}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Atualizar
        </Button>
      </div>

      {/* KPIs com dados reais do dashboard */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total de Vendas</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              R$ {totalSales.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground">
              {totalOrders} pedidos realizados
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Ticket Médio</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              R$ {parseFloat(averageTicket).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground">
              Conversão: {conversionRate}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Clientes</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCustomers.toLocaleString('pt-BR')}</div>
            <p className="text-xs text-muted-foreground">
              Clientes cadastrados
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Produtos</CardTitle>
            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalProductsCount.toLocaleString('pt-BR')}</div>
            <p className="text-xs text-muted-foreground">
              Produtos ativos
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Gráficos */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Desempenho de Vendas
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!hasSalesData ? (
              <div className="text-center py-10 text-muted-foreground">
                <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-sm">Nenhum dado de vendas disponível</p>
                <p className="text-xs">Faça algumas vendas para ver os dados aqui</p>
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
                    formatter={(value) => [`R$${Number(value).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 'Valor']}
                    labelFormatter={(label) => `Mês: ${label}`}
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="vendas" 
                    name="Vendas" 
                    stroke="hsl(220 70% 50%)" 
                    strokeWidth={2} 
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="lucro" 
                    name="Lucro" 
                    stroke="hsl(142 70% 50%)" 
                    strokeWidth={2} 
                    dot={{ r: 4 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="visitas" 
                    name="Visitas" 
                    stroke="hsl(280 70% 50%)" 
                    strokeWidth={2} 
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Vendas por categoria */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5" />
              Vendas por Categoria
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!hasCategoryData ? (
              <div className="text-center py-10 text-muted-foreground">
                <ShoppingBag className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-sm">Nenhuma categoria encontrada</p>
              </div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={categoryData}>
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
                  {categoryData.map((cat, index) => (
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

        {/* Tráfego por horário */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Tráfego por Horário
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!hasTrafficData ? (
              <div className="text-center py-10 text-muted-foreground">
                <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-sm">Nenhum dado de tráfego disponível</p>
                <p className="text-xs">Configure o tracking de eventos</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={trafficData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="hour" 
                    fontSize={12}
                  />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="visits"
                    name="Visitas"
                    stroke="hsl(var(--primary))"
                    fill="hsl(var(--primary))"
                    fillOpacity={0.2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Produtos mais vendidos */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              Produtos Mais Vendidos
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!hasTopProducts ? (
              <div className="text-center py-10 text-muted-foreground">
                <ShoppingCart className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-sm">Nenhum produto vendido ainda</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 font-medium">Produto</th>
                        <th className="text-left py-3 px-4 font-medium">Quantidade</th>
                        <th className="text-left py-3 px-4 font-medium">Valor Total</th>
                        <th className="text-left py-3 px-4 font-medium">ID</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topProducts.map((product) => (
                        <tr key={product.id} className="border-b hover:bg-muted/50">
                          <td className="py-3 px-4">
                            <div className="font-medium">{product.nome}</div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <span className="font-medium">{product.quantidadeTotal}</span>
                              <span className="text-xs text-muted-foreground">unidades</span>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-bold">
                              R$ {product.valorTotal?.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) || '0,00'}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="text-xs font-mono text-muted-foreground">
                              {product.id?.slice(0, 8)}...
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Vendas recentes (últimos 7 dias) */}
        {dashboardData?.recentSales && dashboardData.recentSales.length > 0 && (
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Vendas Recentes (Últimos 7 Dias)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-7 gap-4">
                {dashboardData.recentSales.map((day: any, index: number) => (
                  <div key={index} className="text-center p-4 border rounded-lg">
                    <div className="text-sm text-muted-foreground mb-2">{day.date}</div>
                    <div className="text-xl font-bold">
                      R$ {day.sales?.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) || '0,00'}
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