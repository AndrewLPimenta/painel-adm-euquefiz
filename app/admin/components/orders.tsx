"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Search, 
  RefreshCw, 
  Eye, 
  Edit, 
  Trash2, 
  Download, 
  User, 
  Package, 
  Calendar, 
  DollarSign,
  Truck,
  CheckCircle,
  XCircle,
  Filter,
  BarChart
} from "lucide-react"
import { Loading } from "@/app/admin/components/loading"
import { 
  ordersAPI, 
  formatCurrency, 
  formatDate, 
  getStatusBadgeVariant, 
  getStatusText,
  calculateOrderStats,
  type Order,
  type OrderStatus
} from "@/lib/api-orders"
import { useRouter } from "next/navigation"

export default function Orders() {
  const router = useRouter()
  const [orders, setOrders] = useState<Order[]>([])
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all")
  const [stats, setStats] = useState<any>(null)

  useEffect(() => {
    loadOrders()
  }, [])

  useEffect(() => {
    filterOrders()
  }, [orders, searchQuery, statusFilter])

const loadOrders = async () => {
  try {
    setLoading(true)
    setError(null)
    
    console.log("🔍 Carregando pedidos como admin...")
    
    // Use getAll() que já é para admin
    const ordersData = await ordersAPI.getAll({
      status: statusFilter === "all" ? undefined : statusFilter as OrderStatus,
      sort: 'newest'
    })
    
    console.log(`✅ ${ordersData.length} pedidos carregados`)
    setOrders(ordersData)
    
    // Calcular estatísticas
    const statsData = calculateOrderStats(ordersData)
    setStats(statsData)
    
  } catch (err: any) {
    console.error("❌ Erro ao carregar pedidos:", err)
    
    // Se for erro de não ser admin
    if (err.message?.includes('403') || err.message?.includes('Acesso negado') || err.message?.includes('admin')) {
      setError("Você não tem permissão de administrador para ver todos os pedidos")
    } else {
      setError(err.message || "Erro ao carregar pedidos")
    }
    
    setOrders([])
  } finally {
    setLoading(false)
  }
}

  const filterOrders = () => {
    let filtered = [...orders]
    
    // Filtrar por status
    if (statusFilter !== "all") {
      filtered = filtered.filter(order => order.status === statusFilter)
    }
    
    // Filtrar por busca
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(order => {
        const clienteNome = order.cliente?.nome || ""
        const clienteEmail = order.cliente?.email || ""
        const orderId = order.id || ""
        
        return (
          clienteNome.toLowerCase().includes(query) ||
          clienteEmail.toLowerCase().includes(query) ||
          orderId.toLowerCase().includes(query) ||
          order.status?.toLowerCase().includes(query)
        )
      })
    }
    
    setFilteredOrders(filtered)
  }

  const handleViewOrder = (orderId: string) => {
    window.location.href = `/admin/orders/${orderId}`
  }

  const handleUpdateStatus = async (orderId: string, newStatus: OrderStatus) => {
    try {
      await ordersAPI.updateStatus(orderId, newStatus)
      alert(`Status atualizado para ${getStatusText(newStatus)}`)
      loadOrders() // Recarrega
    } catch (err: any) {
      console.error("Erro ao atualizar status:", err)
      alert(`Erro: ${err.message}`)
    }
  }

  const handleDeleteOrder = async (orderId: string) => {
    if (!confirm("Tem certeza que deseja excluir este pedido?")) return
    
    try {
      await ordersAPI.delete(orderId)
      alert("Pedido excluído com sucesso!")
      setOrders(orders.filter(order => order.id !== orderId))
    } catch (err: any) {
      console.error("Erro ao excluir:", err)
      alert(`Erro: ${err.message}`)
    }
  }

  const handleExportCSV = () => {
    alert("Exportação em desenvolvimento!")
  }

  const statusOptions: Array<{ value: OrderStatus | "all", label: string }> = [
    { value: "all", label: "Todos" },
    { value: "pendente", label: "Pendentes" },
    { value: "pago", label: "Pagos" },
    { value: "processando", label: "Processando" },
    { value: "enviado", label: "Enviados" },
    { value: "entregue", label: "Entregues" },
    { value: "cancelado", label: "Cancelados" },
  ]

  if (loading) return <Loading />
  
  if (error) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center py-12">
          <XCircle className="h-16 w-16 text-destructive mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Erro ao carregar pedidos</h2>
          <p className="text-muted-foreground mb-6">{error}</p>
          <Button onClick={loadOrders}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Tentar novamente
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Pedidos</h1>
          <p className="text-muted-foreground">
            {orders.length} pedido{orders.length !== 1 ? 's' : ''} no total
            {stats && ` • ${formatCurrency(stats.totalValue)} em vendas`}
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleExportCSV} disabled>
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
          <Button variant="outline" size="icon" onClick={loadOrders}>
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Filtros e Estatísticas */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Buscar por cliente, ID ou status..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 w-full md:w-[400px]"
                />
              </div>
            </div>
            
            <div className="flex flex-wrap gap-2">
              {statusOptions.map((status) => (
                <Button
                  key={status.value}
                  variant={statusFilter === status.value ? "default" : "outline"}
                  size="sm"
                  onClick={() => setStatusFilter(status.value)}
                >
                  {status.label}
                  {status.value !== "all" && stats?.byStatus[status.value] && (
                    <Badge variant="secondary" className="ml-2">
                      {stats.byStatus[status.value]}
                    </Badge>
                  )}
                </Button>
              ))}
            </div>
          </div>

          {/* Estatísticas */}
          {stats && (
            <div className="mt-6 grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="text-center p-4 border rounded-lg">
                <div className="text-2xl font-bold">{stats.total}</div>
                <p className="text-sm text-muted-foreground">Total Pedidos</p>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <div className="text-2xl font-bold text-amber-600">{stats.pending}</div>
                <p className="text-sm text-muted-foreground">Pendentes</p>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <div className="text-2xl font-bold text-green-600">{stats.completed}</div>
                <p className="text-sm text-muted-foreground">Entregues</p>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <div className="text-2xl font-bold">{formatCurrency(stats.totalValue)}</div>
                <p className="text-sm text-muted-foreground">Valor Total</p>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <div className="text-2xl font-bold">{formatCurrency(stats.average)}</div>
                <p className="text-sm text-muted-foreground">Ticket Médio</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Lista de Pedidos */}
      <Card>
        <CardContent className="pt-6">
          {filteredOrders.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium mb-2">
                {searchQuery || statusFilter !== "all" 
                  ? "Nenhum pedido encontrado com os filtros atuais" 
                  : "Nenhum pedido cadastrado"}
              </p>
              <p className="text-sm">
                {searchQuery || statusFilter !== "all" 
                  ? "Tente alterar os filtros de busca" 
                  : "Os pedidos aparecerão aqui quando forem criados"}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => (
                <div key={order.id} className="p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    {/* Informações do Pedido */}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Badge variant={getStatusBadgeVariant(order.status)}>
                          {getStatusText(order.status)}
                        </Badge>
                        <span className="text-sm font-mono text-muted-foreground">
                          #{order.id.slice(0, 8)}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <p className="text-sm text-muted-foreground">Cliente</p>
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4" />
                            <span className="font-medium">
                              {order.cliente?.nome || `Cliente ${order.user_id.slice(0, 8)}`}
                            </span>
                          </div>
                        </div>
                        
                        <div>
                          <p className="text-sm text-muted-foreground">Data</p>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            <span>{formatDate(order.created_at)}</span>
                          </div>
                        </div>
                        
                        <div>
                          <p className="text-sm text-muted-foreground">Total</p>
                          <div className="flex items-center gap-2">
                            <DollarSign className="h-4 w-4" />
                            <span className="font-bold">{formatCurrency(order.total)}</span>
                          </div>
                        </div>
                      </div>
                      
                      {order.metodo_pagamento && (
                        <div className="mt-2">
                          <p className="text-sm text-muted-foreground">Pagamento</p>
                          <span className="text-sm">{order.metodo_pagamento}</span>
                        </div>
                      )}
                    </div>
                    
                    {/* Ações */}
                    <div className="flex flex-col sm:flex-row gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewOrder(order.id)}
                        className="justify-start"
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        Ver Detalhes
                      </Button>
                      
                      {order.status === 'pendente' && (
                        <Button
                          variant="default"
                          size="sm"
                          onClick={() => handleUpdateStatus(order.id, 'pago')}
                          className="justify-start"
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Marcar como Pago
                        </Button>
                      )}
                      
                      {order.status === 'pago' && (
                        <Button
                          variant="default"
                          size="sm"
                          onClick={() => handleUpdateStatus(order.id, 'enviado')}
                          className="justify-start"
                        >
                          <Truck className="h-4 w-4 mr-2" />
                          Marcar como Enviado
                        </Button>
                      )}
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteOrder(order.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}