"use client"

import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  Search, 
  RefreshCw, 
  Eye, 
  Trash2, 
  Download, 
  User, 
  Package, 
  Calendar, 
  DollarSign,
  CreditCard,
  AlertCircle,
  Filter,
  ChevronDown,
  ChevronUp,
  Check,
  MoreVertical,
  BarChart3,
  FileText,
  Send,
  Truck,
  CheckCircle,
  XCircle,
  Clock
} from "lucide-react"
import { Loading } from "@/app/admin/components/loading"
import { 
  ordersAdminAPI, 
  formatCurrency, 
  formatDate, 
  getStatusBadgeVariant, 
  getStatusText,
  getNextStatus,
  parseEnderecoEntrega,
  type Order,
  type OrderStatus
} from "@/lib/api-orders"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
  DropdownMenuGroup,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { toast } from "sonner"

export default function Orders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all")
  const [stats, setStats] = useState<any>(null)
  const [advancedFilters, setAdvancedFilters] = useState({
    dateFrom: "",
    dateTo: "",
    minAmount: "",
    maxAmount: "",
    paymentMethod: "all"
  })
  const [showFilters, setShowFilters] = useState(false)
  const [selectedOrders, setSelectedOrders] = useState<string[]>([])
  const [selectAll, setSelectAll] = useState(false)
  const [bulkStatusDialog, setBulkStatusDialog] = useState(false)
  const [exportDialog, setExportDialog] = useState(false)
  const [exportFormat, setExportFormat] = useState("csv")

  useEffect(() => {
    loadOrders()
  }, [])

  useEffect(() => {
    filterOrders()
  }, [orders, searchQuery, statusFilter, advancedFilters])

  const loadOrders = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const ordersData = await ordersAdminAPI.getAll({
        status: statusFilter === "all" ? undefined : statusFilter,
        date_from: advancedFilters.dateFrom || undefined,
        date_to: advancedFilters.dateTo || undefined,
        min_amount: advancedFilters.minAmount || undefined,
        max_amount: advancedFilters.maxAmount || undefined,
        payment_method: advancedFilters.paymentMethod !== "all" ? advancedFilters.paymentMethod : undefined,
        sort: 'newest'
      })

      setOrders(ordersData)

      const statsData = await ordersAdminAPI.getAdvancedStats()
      setStats(statsData)

      toast.success(`${ordersData.length} pedidos carregados`)

    } catch (err: any) {
      console.error("❌ Erro ao carregar pedidos:", err)
      let errorMessage = "Erro ao carregar pedidos"
      
      if (err.message?.includes('403') || err.message?.includes('admin')) {
        errorMessage = "Você não tem permissão de administrador"
      } else if (err.message?.includes('401')) {
        errorMessage = "Sessão expirada. Faça login novamente"
      } else if (err.message?.includes('network')) {
        errorMessage = "Erro de conexão. Verifique sua internet"
      } else {
        errorMessage = err.message || errorMessage
      }
      
      setError(errorMessage)
      setOrders([])
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const filterOrders = useCallback(() => {
    let filtered = [...orders]

    if (statusFilter !== "all") {
      filtered = filtered.filter(order => order.status === statusFilter)
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(order => {
        const clienteNome = order.cliente?.nome?.toLowerCase() || ""
        const clienteEmail = order.cliente?.email?.toLowerCase() || ""
        const orderId = order.id?.toLowerCase() || ""
        const clientePhone = order.cliente?.whatsapp?.toLowerCase() || ""
        
        return (
          clienteNome.includes(query) ||
          clienteEmail.includes(query) ||
          orderId.includes(query) ||
          clientePhone.includes(query)
        )
      })
    }

    // Filtros avançados
    if (advancedFilters.dateFrom) {
      filtered = filtered.filter(order => 
        new Date(order.created_at) >= new Date(advancedFilters.dateFrom)
      )
    }

    if (advancedFilters.dateTo) {
      filtered = filtered.filter(order => 
        new Date(order.created_at) <= new Date(advancedFilters.dateTo)
      )
    }

    if (advancedFilters.minAmount) {
      const min = parseFloat(advancedFilters.minAmount)
      filtered = filtered.filter(order => order.total >= min)
    }

    if (advancedFilters.maxAmount) {
      const max = parseFloat(advancedFilters.maxAmount)
      filtered = filtered.filter(order => order.total <= max)
    }

    if (advancedFilters.paymentMethod !== "all") {
      filtered = filtered.filter(order => 
        order.metodo_pagamento === advancedFilters.paymentMethod
      )
    }

    setFilteredOrders(filtered)
  }, [orders, searchQuery, statusFilter, advancedFilters])

  const handleViewOrder = (orderId: string) => {
    window.open(`/admin/orders/${orderId}`, '_blank')
  }

  const handleUpdateStatus = async (orderId: string, newStatus: OrderStatus) => {
    try {
      await ordersAdminAPI.updateStatus(orderId, newStatus)
      toast.success(`Status atualizado para ${getStatusText(newStatus)}`)
      loadOrders()
    } catch (err: any) {
      toast.error(`Erro: ${err.message}`)
    }
  }

  const handleDeleteOrder = async (orderId: string) => {
    if (!confirm("Tem certeza que deseja excluir este pedido? Esta ação não pode ser desfeita.")) return

    try {
      await ordersAdminAPI.delete(orderId)
      toast.success("Pedido excluído com sucesso!")
      setOrders(orders.filter(order => order.id !== orderId))
    } catch (err: any) {
      toast.error(`Erro: ${err.message}`)
    }
  }

  const handleSelectOrder = (orderId: string) => {
    setSelectedOrders(prev => 
      prev.includes(orderId) 
        ? prev.filter(id => id !== orderId)
        : [...prev, orderId]
    )
  }

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedOrders([])
    } else {
      setSelectedOrders(filteredOrders.map(order => order.id))
    }
    setSelectAll(!selectAll)
  }

  const handleBulkUpdateStatus = async (newStatus: OrderStatus) => {
    if (selectedOrders.length === 0) {
      toast.warning("Selecione pelo menos um pedido")
      return
    }

    try {
      await ordersAdminAPI.bulkUpdateStatus(selectedOrders, newStatus)
      toast.success(`${selectedOrders.length} pedido(s) atualizado(s)`)
      setSelectedOrders([])
      setBulkStatusDialog(false)
      loadOrders()
    } catch (err: any) {
      toast.error(`Erro: ${err.message}`)
    }
  }

  const handleExportOrders = async () => {
    try {
      const params = new URLSearchParams({
        format: exportFormat,
        status: statusFilter === "all" ? "" : statusFilter,
        date_from: advancedFilters.dateFrom || "",
        date_to: advancedFilters.dateTo || ""
      }).toString()

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders/admin/export?${params}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })

      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `pedidos_${new Date().toISOString().split('T')[0]}.${exportFormat}`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
        toast.success("Exportação iniciada")
        setExportDialog(false)
      } else {
        throw new Error("Falha na exportação")
      }
    } catch (err: any) {
      toast.error(`Erro: ${err.message}`)
    }
  }

  const clearFilters = () => {
    setSearchQuery("")
    setStatusFilter("all")
    setAdvancedFilters({
      dateFrom: "",
      dateTo: "",
      minAmount: "",
      maxAmount: "",
      paymentMethod: "all"
    })
  }

  const getStatusIcon = (status: OrderStatus) => {
    switch(status) {
      case 'pendente': return <Clock className="h-4 w-4" />
      case 'pago': return <CheckCircle className="h-4 w-4" />
      case 'processando': return <RefreshCw className="h-4 w-4" />
      case 'enviado': return <Truck className="h-4 w-4" />
      case 'entregue': return <Package className="h-4 w-4" />
      case 'cancelado': return <XCircle className="h-4 w-4" />
      default: return <AlertCircle className="h-4 w-4" />
    }
  }

  const statusOptions: Array<{ value: OrderStatus | "all", label: string, icon?: any }> = [
    { value: "all", label: "Todos", icon: <BarChart3 className="h-4 w-4" /> },
    { value: "pendente", label: "Pendentes", icon: <Clock className="h-4 w-4" /> },
    { value: "pago", label: "Pagos", icon: <CheckCircle className="h-4 w-4" /> },
    { value: "processando", label: "Processando", icon: <RefreshCw className="h-4 w-4" /> },
    { value: "enviado", label: "Enviados", icon: <Truck className="h-4 w-4" /> },
    { value: "entregue", label: "Entregues", icon: <Package className="h-4 w-4" /> },
    { value: "cancelado", label: "Cancelados", icon: <XCircle className="h-4 w-4" /> },
  ]

  const paymentMethods = [
    { value: "all", label: "Todos" },
    { value: "pix", label: "PIX" },
    { value: "cartao_credito", label: "Cartão de Crédito" },
    { value: "cartao_debito", label: "Cartão de Débito" },
    { value: "boleto", label: "Boleto" },
    { value: "dinheiro", label: "Dinheiro" }
  ]

  if (loading) return<Loading message="Carregando pedidos..." />

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center py-12">
          <AlertCircle className="h-16 w-16 text-destructive mx-auto mb-4" />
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
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Pedidos</h1>
          <p className="text-muted-foreground">
            {orders.length} pedido{orders.length !== 1 ? 's' : ''} no total
            {stats?.general && ` • ${formatCurrency(stats.general.total_revenue)} em vendas`}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {selectedOrders.length > 0 && (
            <>
              <Badge variant="secondary" className="mr-2">
                {selectedOrders.length} selecionado{selectedOrders.length !== 1 ? 's' : ''}
              </Badge>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    Ações em massa
                    <ChevronDown className="ml-2 h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuLabel>Ações para {selectedOrders.length} pedido(s)</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setBulkStatusDialog(true)}>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Atualizar status
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => alert("Função em desenvolvimento")}>
                    <Send className="mr-2 h-4 w-4" />
                    Enviar notificação
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}
          
          <Button 
            variant="outline" 
            onClick={() => setExportDialog(true)}
          >
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
          <Button 
            variant="outline" 
            size="icon" 
            onClick={loadOrders}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {/* Filtros e Estatísticas */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    placeholder="Buscar por cliente, ID, email ou telefone..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 w-full md:w-[400px]"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowFilters(!showFilters)}
                  className="flex items-center gap-1"
                >
                  <Filter className="h-4 w-4" />
                  Filtros
                  {showFilters ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </Button>
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                >
                  Limpar
                </Button>
              </div>
            </div>

            {/* Filtros Avançados */}
            {showFilters && (
              <div className="p-4 border rounded-lg bg-muted/50 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <Label htmlFor="dateFrom">Data inicial</Label>
                    <Input
                      id="dateFrom"
                      type="date"
                      value={advancedFilters.dateFrom}
                      onChange={(e) => setAdvancedFilters(prev => ({ ...prev, dateFrom: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="dateTo">Data final</Label>
                    <Input
                      id="dateTo"
                      type="date"
                      value={advancedFilters.dateTo}
                      onChange={(e) => setAdvancedFilters(prev => ({ ...prev, dateTo: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="minAmount">Valor mínimo (R$)</Label>
                    <Input
                      id="minAmount"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={advancedFilters.minAmount}
                      onChange={(e) => setAdvancedFilters(prev => ({ ...prev, minAmount: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="maxAmount">Valor máximo (R$)</Label>
                    <Input
                      id="maxAmount"
                      type="number"
                      step="0.01"
                      placeholder="99999.99"
                      value={advancedFilters.maxAmount}
                      onChange={(e) => setAdvancedFilters(prev => ({ ...prev, maxAmount: e.target.value }))}
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <Label htmlFor="paymentMethod">Método de pagamento</Label>
                    <Select
                      value={advancedFilters.paymentMethod}
                      onValueChange={(value) => setAdvancedFilters(prev => ({ ...prev, paymentMethod: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        {paymentMethods.map(method => (
                          <SelectItem key={method.value} value={method.value}>
                            {method.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            )}

            {/* Botões de Status */}
            <div className="flex flex-wrap gap-2">
              {statusOptions.map((status) => (
                <Button
                  key={status.value}
                  variant={statusFilter === status.value ? "default" : "outline"}
                  size="sm"
                  onClick={() => setStatusFilter(status.value)}
                  className="flex items-center gap-1"
                >
                  {status.icon && <span className="mr-1">{status.icon}</span>}
                  {status.label}
                  {status.value !== "all" && stats?.by_status?.[status.value] && (
                    <Badge variant="secondary" className="ml-1">
                      {stats.by_status[status.value]}
                    </Badge>
                  )}
                </Button>
              ))}
            </div>

            {/* Estatísticas Rápidas */}
            {stats && (
              <div className="mt-6 grid grid-cols-2 md:grid-cols-5 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold">{stats.general?.total_orders || 0}</div>
                  <p className="text-sm text-muted-foreground">Total Pedidos</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-amber-600">{stats.by_status?.pendente || 0}</div>
                  <p className="text-sm text-muted-foreground">Pendentes</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{stats.by_status?.entregue || 0}</div>
                  <p className="text-sm text-muted-foreground">Entregues</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold">{formatCurrency(stats.general?.total_revenue || 0)}</div>
                  <p className="text-sm text-muted-foreground">Faturamento</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold">{formatCurrency(stats.general?.average_order_value || 0)}</div>
                  <p className="text-sm text-muted-foreground">Ticket Médio</p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Diálogos */}
      <Dialog open={bulkStatusDialog} onOpenChange={setBulkStatusDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Atualizar status em massa</DialogTitle>
            <DialogDescription>
              Atualizar status para {selectedOrders.length} pedido(s) selecionado(s)
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Novo status</Label>
              <Select onValueChange={(value: OrderStatus) => handleBulkUpdateStatus(value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o status" />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions
                    .filter(s => s.value !== "all")
                    .map(status => (
                      <SelectItem key={status.value} value={status.value as OrderStatus}>
                        {status.label}
                      </SelectItem>
                    ))
                  }
                </SelectContent>
              </Select>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={exportDialog} onOpenChange={setExportDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Exportar pedidos</DialogTitle>
            <DialogDescription>
              Exportar {filteredOrders.length} pedido(s) com os filtros atuais
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Formato</Label>
              <Select value={exportFormat} onValueChange={setExportFormat}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o formato" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="csv">CSV (Excel)</SelectItem>
                  <SelectItem value="json">JSON</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Filtros aplicados</Label>
              <div className="text-sm text-muted-foreground space-y-1">
                <p>Status: {statusFilter === "all" ? "Todos" : getStatusText(statusFilter)}</p>
                {advancedFilters.dateFrom && <p>De: {advancedFilters.dateFrom}</p>}
                {advancedFilters.dateTo && <p>Até: {advancedFilters.dateTo}</p>}
                {advancedFilters.minAmount && <p>Valor mínimo: R$ {advancedFilters.minAmount}</p>}
                {advancedFilters.maxAmount && <p>Valor máximo: R$ {advancedFilters.maxAmount}</p>}
                {advancedFilters.paymentMethod !== "all" && (
                  <p>Pagamento: {paymentMethods.find(m => m.value === advancedFilters.paymentMethod)?.label}</p>
                )}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setExportDialog(false)}>
              Cancelar
            </Button>
            <Button onClick={handleExportOrders}>
              <Download className="mr-2 h-4 w-4" />
              Exportar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Lista de Pedidos */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={selectAll}
                onChange={handleSelectAll}
                className="h-4 w-4 rounded border-gray-300"
              />
              <span className="text-sm text-muted-foreground">
                {filteredOrders.length} pedido{filteredOrders.length !== 1 ? 's' : ''} encontrado{filteredOrders.length !== 1 ? 's' : ''}
              </span>
            </div>
            <div className="text-sm text-muted-foreground">
              Total filtrado: {formatCurrency(filteredOrders.reduce((sum, order) => sum + order.total, 0))}
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium mb-2">
                {searchQuery || statusFilter !== "all" || advancedFilters.dateFrom || advancedFilters.dateTo
                  ? "Nenhum pedido encontrado com os filtros atuais" 
                  : "Nenhum pedido cadastrado"}
              </p>
              <p className="text-sm">
                {searchQuery || statusFilter !== "all" || advancedFilters.dateFrom || advancedFilters.dateTo
                  ? "Tente alterar os filtros de busca" 
                  : "Os pedidos aparecerão aqui quando forem criados"}
              </p>
              {(searchQuery || statusFilter !== "all" || advancedFilters.dateFrom || advancedFilters.dateTo) && (
                <Button variant="outline" size="sm" onClick={clearFilters} className="mt-4">
                  Limpar filtros
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredOrders.map((order) => {
                const nextStatus = getNextStatus(order.status)
                const endereco = parseEnderecoEntrega(order.endereco_entrega_cliente)
                
                return (
                  <div key={order.id} className="p-4 border rounded-lg hover:bg-muted/50 transition-colors group">
                    <div className="flex items-start gap-4">
                      <input
                        type="checkbox"
                        checked={selectedOrders.includes(order.id)}
                        onChange={() => handleSelectOrder(order.id)}
                        className="h-4 w-4 rounded border-gray-300 mt-1 flex-shrink-0"
                      />
                      
                      <div className="flex-1">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-3">
                          <div className="flex items-center gap-3">
                            <Badge variant={getStatusBadgeVariant(order.status)} className="flex items-center gap-1">
                              {getStatusIcon(order.status)}
                              {getStatusText(order.status)}
                            </Badge>
                            <span className="text-sm font-mono text-muted-foreground" title={order.id}>
                              #{order.id.slice(0, 8).toUpperCase()}
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <span className="text-lg font-bold">{formatCurrency(order.total)}</span>
                            <span className="text-sm text-muted-foreground">
                              {formatDate(order.created_at, false)}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                          <div>
                            <p className="text-sm text-muted-foreground">Cliente</p>
                            <div className="flex items-center gap-2">
                              <User className="h-4 w-4 text-muted-foreground" />
                              <span className="font-medium truncate">
                                {order.cliente?.nome || `Cliente ${order.user_id.slice(0, 8)}`}
                              </span>
                            </div>
                            {order.cliente?.email && (
                              <p className="text-sm text-muted-foreground truncate ml-6">{order.cliente.email}</p>
                            )}
                          </div>

                          <div>
                            <p className="text-sm text-muted-foreground">Pagamento</p>
                            <div className="flex items-center gap-2">
                              <CreditCard className="h-4 w-4 text-muted-foreground" />
                              <span>{order.metodo_pagamento || "Não especificado"}</span>
                            </div>
                          </div>

                          <div>
                            <p className="text-sm text-muted-foreground">Itens</p>
                            <div className="flex items-center gap-2">
                              <Package className="h-4 w-4 text-muted-foreground" />
                              <span>{(order.pedido_itens || order.itens || []).length} produto(s)</span>
                            </div>
                          </div>
                        </div>

                        {endereco && (
                          <div className="text-sm text-muted-foreground mb-3">
                            <div className="flex items-start gap-2">
                              <span className="mt-0.5">📍</span>
                              <span>{endereco.rua}, {endereco.numero} - {endereco.bairro}, {endereco.cidade}/{endereco.estado}</span>
                            </div>
                          </div>
                        )}

                        <div className="flex items-center justify-between mt-4 pt-3 border-t">
                          <div className="text-sm text-muted-foreground">
                            <span className="font-medium">Subtotal:</span> {formatCurrency(order.subtotal)}
                            {order.frete > 0 && <span className="ml-3"><span className="font-medium">Frete:</span> {formatCurrency(order.frete)}</span>}
                            {order.desconto > 0 && <span className="ml-3"><span className="font-medium">Desconto:</span> -{formatCurrency(order.desconto)}</span>}
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleViewOrder(order.id)}
                              className="opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <Eye className="h-4 w-4 mr-2" />
                              Detalhes
                            </Button>
                            
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleViewOrder(order.id)}>
                                  <Eye className="mr-2 h-4 w-4" />
                                  Ver detalhes
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                {nextStatus && (
                                  <DropdownMenuItem onClick={() => handleUpdateStatus(order.id, nextStatus)}>
                                    <CheckCircle className="mr-2 h-4 w-4" />
                                    {`Marcar como ${getStatusText(nextStatus)}`}
                                  </DropdownMenuItem>
                                )}
                                {order.status !== 'cancelado' && order.status !== 'entregue' && (
                                  <DropdownMenuItem onClick={() => handleUpdateStatus(order.id, 'cancelado')}>
                                    <XCircle className="mr-2 h-4 w-4" />
                                    Cancelar pedido
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuSeparator />
                                <DropdownMenuItem 
                                  onClick={() => handleDeleteOrder(order.id)}
                                  className="text-destructive"
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Excluir pedido
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}