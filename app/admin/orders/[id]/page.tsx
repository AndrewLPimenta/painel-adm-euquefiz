// app/admin/orders/[id]/page.tsx - ATUALIZADO
"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { 
  ArrowLeft, 
  Edit, 
  Download, 
  User, 
  Package, 
  Calendar, 
  DollarSign,
  Truck,
  CreditCard,
  MapPin,
  Phone,
  Mail,
  FileText,
  CheckCircle,
  XCircle,
  Printer,
  RefreshCw,
  AlertCircle
} from "lucide-react"
import { 
  ordersAPI, 
  formatCurrency, 
  formatDate, 
  getStatusBadgeVariant, 
  getStatusText,
  getStatusColor,
  type Order, 
  type OrderStatus 
} from "@/lib/api-orders"

export default function OrderDetailPage() {
  const params = useParams()
  const router = useRouter()
  const orderId = params.id as string
  
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [updating, setUpdating] = useState(false)
  const [debugInfo, setDebugInfo] = useState<any>(null)

  useEffect(() => {
    if (orderId) {
      loadOrder()
    }
  }, [orderId])

  const loadOrder = async () => {
    try {
      setLoading(true)
      setError(null)
      console.log(`🔍 Carregando pedido ${orderId}...`)
      
      const orderData = await ordersAPI.getById(orderId)
      console.log(`✅ Pedido carregado:`, orderData)
      setOrder(orderData)
      
    } catch (err: any) {
      console.error("❌ Erro ao carregar pedido:", err)
      
      // Detectar tipo de erro
      if (err.message?.includes('404') || err.message?.includes('não encontrado')) {
        setError("Pedido não encontrado")
      } else if (err.message?.includes('401') || err.message?.includes('autenticado')) {
        setError("Você precisa fazer login como administrador")
      } else if (err.message?.includes('403') || err.message?.includes('admin')) {
        setError("Apenas administradores podem acessar este pedido")
      } else {
        setError(err.message || "Erro ao carregar pedido")
      }
      
      setOrder(null)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateStatus = async (newStatus: OrderStatus) => {
    if (!order) return
    
    try {
      setUpdating(true)
      console.log(`🔄 Atualizando status para: ${newStatus}`)
      
      const updatedOrder = await ordersAPI.updateStatus(order.id, newStatus)
      
      // Atualiza localmente
      setOrder(updatedOrder)
      
      console.log(`✅ Status atualizado para ${getStatusText(newStatus)}`)
      alert(`✅ Status atualizado para ${getStatusText(newStatus)}`)
      
    } catch (err: any) {
      console.error("❌ Erro ao atualizar status:", err)
      alert(`❌ Erro: ${err.message || "Falha ao atualizar status"}`)
    } finally {
      setUpdating(false)
    }
  }

  const handleDeleteOrder = async () => {
    if (!order) return
    
    if (!confirm(`Tem certeza que deseja excluir o pedido #${order.id.slice(0, 8)}? Esta ação não pode ser desfeita.`)) {
      return
    }
    
    try {
      const result = await ordersAPI.delete(order.id)
      
      if (result.success) {
        alert("✅ Pedido excluído com sucesso!")
        router.push("/admin/orders")
      } else {
        alert(`❌ ${result.message}`)
      }
      
    } catch (err: any) {
      console.error("❌ Erro ao excluir pedido:", err)
      alert(`❌ Erro: ${err.message || "Falha ao excluir pedido"}`)
    }
  }

  const handlePrint = () => {
    window.print()
  }

  const handleExportPDF = () => {
    alert("📄 Exportação PDF em desenvolvimento!")
  }

  const getNextStatus = (currentStatus: OrderStatus): OrderStatus | null => {
    const statusFlow: Record<OrderStatus, OrderStatus | null> = {
      'pendente': 'pago',
      'pago': 'processando',
      'processando': 'enviado',
      'enviado': 'entregue',
      'entregue': null,
      'cancelado': null
    }
    return statusFlow[currentStatus] || null
  }

  // Debug: exibir informações da API
  const debugAPI = async () => {
    try {
      console.group("🔍 Debug API")
      const token = localStorage.getItem("token")
      console.log("Token:", token?.substring(0, 30) + "...")
      
      const test = await ordersAPI.testConnection()
      console.log("Teste conexão:", test)
      
      setDebugInfo(test)
      console.groupEnd()
    } catch (err) {
      console.error("Debug error:", err)
    }
  }

  // Renderização do endereço
  const renderEndereco = () => {
    if (!order?.endereco_entrega) {
      return <p className="text-muted-foreground">Endereço não especificado</p>
    }
    
    if (typeof order.endereco_entrega === 'string') {
      try {
        const endereco = JSON.parse(order.endereco_entrega)
        return (
          <div className="flex items-start gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
            <div>
              <p>{endereco.logradouro}, {endereco.numero}</p>
              <p className="text-sm text-muted-foreground">
                {endereco.bairro && `${endereco.bairro}, `}
                {endereco.cidade} - {endereco.estado}
              </p>
              <p className="text-sm text-muted-foreground">
                CEP: {endereco.cep}
              </p>
              {endereco.complemento && (
                <p className="text-sm text-muted-foreground">
                  Complemento: {endereco.complemento}
                </p>
              )}
            </div>
          </div>
        )
      } catch {
        return <p className="text-muted-foreground">{order.endereco_entrega}</p>
      }
    } else {
      const endereco = order.endereco_entrega
      return (
        <div className="flex items-start gap-2">
          <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
          <div>
            <p>{endereco.logradouro}, {endereco.numero}</p>
            <p className="text-sm text-muted-foreground">
              {endereco.bairro && `${endereco.bairro}, `}
              {endereco.cidade} - {endereco.estado}
            </p>
            <p className="text-sm text-muted-foreground">
              CEP: {endereco.cep}
            </p>
            {endereco.complemento && (
              <p className="text-sm text-muted-foreground">
                Complemento: {endereco.complemento}
              </p>
            )}
          </div>
        </div>
      )
    }
  }

  // Renderização do cliente
  const renderCliente = () => {
    if (!order?.cliente) {
      return (
        <div>
          <p className="text-sm text-muted-foreground">Cliente</p>
          <p className="font-medium">ID: {order?.user_id?.slice(0, 8) || 'Desconhecido'}</p>
        </div>
      )
    }
    
    const cliente = order.cliente
    return (
      <div className="space-y-3">
        <div>
          <p className="text-sm text-muted-foreground">Nome</p>
          <p className="font-medium">{cliente.nome}</p>
        </div>
        
        <div>
          <p className="text-sm text-muted-foreground">Email</p>
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-muted-foreground flex-shrink-0" />
            <p className="truncate">{cliente.email}</p>
          </div>
        </div>
        
        {(cliente.telefone || cliente.whatsapp) && (
          <div>
            <p className="text-sm text-muted-foreground">Contato</p>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-muted-foreground flex-shrink-0" />
              <p>{cliente.telefone || cliente.whatsapp}</p>
            </div>
          </div>
        )}
      </div>
    )
  }

  // Loading state
  if (loading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-48" />
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <Skeleton className="h-64 w-full rounded-lg" />
            <Skeleton className="h-48 w-full rounded-lg" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-48 w-full rounded-lg" />
            <Skeleton className="h-48 w-full rounded-lg" />
            <Skeleton className="h-32 w-full rounded-lg" />
          </div>
        </div>
      </div>
    )
  }

  // Error state
  if (error || !order) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center py-12">
          <AlertCircle className="h-16 w-16 text-destructive mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">
            {error || "Pedido não encontrado"}
          </h2>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            O pedido #{orderId?.slice(0, 8) || 'desconhecido'} não existe ou você não tem permissão para acessá-lo.
          </p>
          
          <div className="flex gap-3 justify-center flex-wrap">
            <Button onClick={() => router.push("/admin/orders")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar para Pedidos
            </Button>
            <Button variant="outline" onClick={loadOrder}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Tentar novamente
            </Button>
            <Button variant="secondary" onClick={debugAPI}>
              🔍 Debug API
            </Button>
          </div>
          
          {debugInfo && (
            <div className="mt-8 p-4 bg-gray-50 rounded-lg text-left max-w-md mx-auto">
              <h4 className="font-semibold mb-2">Informações de Debug:</h4>
              <pre className="text-xs bg-gray-100 p-2 rounded overflow-auto">
                {JSON.stringify(debugInfo, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4">
          <Button 
            variant="outline" 
            size="icon" 
            onClick={() => router.push("/admin/orders")}
            className="flex-shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Pedido #{order.id.slice(0, 8)}</h1>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <Badge 
                variant={getStatusBadgeVariant(order.status)} 
                className="text-sm flex-shrink-0"
              >
                {getStatusText(order.status)}
              </Badge>
              <span className="text-sm text-muted-foreground">
                Criado em {formatDate(order.created_at, true)}
              </span>
            </div>
          </div>
        </div>
        
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-2" />
            Imprimir
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportPDF}>
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Coluna 1: Informações principais */}
        <div className="lg:col-span-2 space-y-6">
          {/* Produtos */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Produtos ({order.itens?.length || 0})
                </h3>
                <Badge variant="outline">
                  {order.itens?.reduce((sum, item) => sum + item.quantidade, 0) || 0} itens
                </Badge>
              </div>
              
              {order.itens && order.itens.length > 0 ? (
                <div className="space-y-3">
                  {order.itens.map((item, index) => {
                    const subtotal = item.subtotal || (item.quantidade * item.preco_unitario)
                    return (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-12 w-12 bg-muted rounded flex items-center justify-center flex-shrink-0">
                            {item.produto?.imagem_url ? (
                              <img 
                                src={item.produto.imagem_url} 
                                alt={item.produto.nome}
                                className="h-full w-full object-cover rounded"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none'
                                  e.currentTarget.nextElementSibling?.classList.remove('hidden')
                                }}
                              />
                            ) : null}
                            <Package className="h-6 w-6 text-muted-foreground" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium truncate">
                              {item.produto?.nome || `Produto ${item.produto_id?.slice(0, 8) || 'ID'}`}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Quantidade: {item.quantidade} × {formatCurrency(item.preco_unitario)}
                            </p>
                            {item.produto_id && (
                              <p className="text-xs text-gray-500 font-mono">
                                ID: {item.produto_id.slice(0, 8)}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="font-bold">{formatCurrency(subtotal)}</p>
                          <p className="text-sm text-muted-foreground">
                            {formatCurrency(item.preco_unitario)} cada
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="text-center py-8 border rounded-lg">
                  <Package className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">Nenhum produto encontrado</p>
                </div>
              )}

              <Separator className="my-4" />
              
              {/* Resumo do Pedido */}
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">{formatCurrency(order.subtotal)}</span>
                </div>
                
                {order.frete > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Frete</span>
                    <span className="font-medium">{formatCurrency(order.frete)}</span>
                  </div>
                )}
                
                {order.desconto > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Desconto</span>
                    <span className="font-medium text-green-600">-{formatCurrency(order.desconto)}</span>
                  </div>
                )}
                
                <Separator />
                
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span>{formatCurrency(order.total)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Informações de Pagamento */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Informações de Pagamento
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Método de Pagamento</p>
                  <p className="font-medium">
                    {order.metodo_pagamento ? order.metodo_pagamento.replace(/_/g, ' ').toUpperCase() : "Não especificado"}
                  </p>
                </div>
                
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Status do Pagamento</p>
                  <Badge 
                    variant={order.status === 'pago' || order.status === 'entregue' ? "success" : "secondary"}
                    className="capitalize"
                  >
                    {order.status === 'pago' || order.status === 'entregue' ? "Pago" : "Pendente"}
                  </Badge>
                </div>
                
                {order.pagamento_id && (
                  <div className="md:col-span-2">
                    <p className="text-sm text-muted-foreground mb-1">ID do Pagamento</p>
                    <p className="font-mono text-sm bg-gray-50 p-2 rounded truncate">
                      {order.pagamento_id}
                    </p>
                  </div>
                )}
              </div>
              
              {order.data_entrega && (
                <div className="mt-4">
                  <p className="text-sm text-muted-foreground mb-1">Data de Entrega</p>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span>{formatDate(order.data_entrega)}</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Coluna 2: Informações laterais */}
        <div className="space-y-6">
          {/* Cliente */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <User className="h-5 w-5" />
                Cliente
              </h3>
              {renderCliente()}
            </CardContent>
          </Card>

          {/* Entrega */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Truck className="h-5 w-5" />
                Entrega
              </h3>
              {renderEndereco()}
            </CardContent>
          </Card>

          {/* Ações */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="text-lg font-semibold mb-4">Ações</h3>
              
              <div className="space-y-2">
                {/* Próximo status */}
                {getNextStatus(order.status) && (
                  <Button 
                    className="w-full justify-start"
                    onClick={() => handleUpdateStatus(getNextStatus(order.status)!)}
                    disabled={updating}
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    {updating ? "Atualizando..." : `Marcar como ${getStatusText(getNextStatus(order.status)!)}`}
                  </Button>
                )}
                
                {/* Cancelar */}
                {order.status !== 'cancelado' && order.status !== 'entregue' && (
                  <Button 
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => {
                      if (confirm("Tem certeza que deseja cancelar este pedido?")) {
                        handleUpdateStatus('cancelado')
                      }
                    }}
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Cancelar Pedido
                  </Button>
                )}
                
                {/* Excluir */}
                <Button 
                  variant="destructive" 
                  className="w-full justify-start"
                  onClick={handleDeleteOrder}
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  Excluir Pedido
                </Button>
                
                {/* Recarregar */}
                <Button 
                  variant="ghost" 
                  className="w-full justify-start"
                  onClick={loadOrder}
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Recarregar
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Notas */}
          {order.observacoes && (
            <Card>
              <CardContent className="pt-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Observações
                </h3>
                <div className="bg-gray-50 p-3 rounded">
                  <p className="text-muted-foreground whitespace-pre-line">{order.observacoes}</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Metadados */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="text-lg font-semibold mb-4">Informações</h3>
              
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-muted-foreground">ID do Pedido</p>
                  <p className="font-mono bg-gray-50 p-2 rounded truncate">{order.id}</p>
                </div>
                
                <div>
                  <p className="text-muted-foreground">ID do Usuário</p>
                  <p className="font-mono bg-gray-50 p-2 rounded truncate">{order.user_id}</p>
                </div>
                
                <div>
                  <p className="text-muted-foreground">Criado em</p>
                  <p>{formatDate(order.created_at, true)}</p>
                </div>
                
                <div>
                  <p className="text-muted-foreground">Atualizado em</p>
                  <p>{formatDate(order.updated_at, true)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}