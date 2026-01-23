// app/admin/orders/[id]/page.tsx - VERSÃO COMPLETA E CORRIGIDA
"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { toast } from "sonner"
import { 
  ArrowLeft, 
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
  AlertCircle,
  Edit,
  Copy,
  ExternalLink,
  MoreVertical,
  Clock,
  History,
  MessageSquare,
  Send,
  QrCode,
  Trash
} from "lucide-react"
import { 
  ordersAdminAPI,  
  formatCurrency, 
  formatDate, 
  getStatusBadgeVariant, 
  getStatusText,
  getNextStatus,
  getStatusIcon,
  getPaymentMethodIcon,
  calculateOrderAge,
  parseEnderecoEntrega,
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
  const [noteText, setNoteText] = useState("")
  const [addNoteDialog, setAddNoteDialog] = useState(false)
  const [statusHistory, setStatusHistory] = useState<any[]>([])

  useEffect(() => {
    if (orderId) {
      loadOrder()
      loadStatusHistory()
    }
  }, [orderId])

  const loadOrder = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const orderData = await ordersAdminAPI.getById(orderId)
      setOrder(orderData)
      
      toast.success("Pedido carregado com sucesso!")
      
    } catch (err: any) {
      console.error("❌ Erro ao carregar pedido:", err)
      
      let errorMessage = "Erro ao carregar pedido"
      
      if (err.message?.includes('404') || err.message?.includes('não encontrado')) {
        errorMessage = "Pedido não encontrado"
      } else if (err.message?.includes('401')) {
        errorMessage = "Sessão expirada. Faça login novamente"
        router.push('/')
      } else if (err.message?.includes('403')) {
        errorMessage = "Apenas administradores podem acessar este pedido"
        router.push('/admin/orders')
      } else if (err.message?.includes('failed') || err.message?.includes('network')) {
        errorMessage = "Erro de conexão. Verifique sua internet"
      } else {
        errorMessage = err.message || "Erro desconhecido"
      }
      
      setError(errorMessage)
      setOrder(null)
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const loadStatusHistory = async () => {
    try {
      // Buscar histórico de status
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders/${orderId}/history`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        setStatusHistory(data.data || [])
      }
    } catch (err) {
      console.error("Erro ao carregar histórico:", err)
    }
  }

  const handleUpdateStatus = async (newStatus: OrderStatus) => {
    if (!order) return
    
    try {
      setUpdating(true)
      
      const updatedOrder = await ordersAdminAPI.updateStatus(order.id, newStatus)
      setOrder(updatedOrder)
      
      toast.success(`✅ Status atualizado para ${getStatusText(newStatus)}`)
      
      // Recarregar histórico
      await loadStatusHistory()
      
    } catch (err: any) {
      console.error("❌ Erro ao atualizar status:", err)
      toast.error(`❌ Erro: ${err.message || "Falha ao atualizar status"}`)
    } finally {
      setUpdating(false)
    }
  }

  const handleAddNote = async () => {
    if (!order || !noteText.trim()) return
    
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders/${orderId}/note`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          note: noteText,
          is_private: true // Nota interna para administradores
        })
      })
      
      if (response.ok) {
        toast.success("Nota adicionada com sucesso!")
        setNoteText("")
        setAddNoteDialog(false)
        // Recarregar pedido para ver a nova nota
        loadOrder()
      } else {
        throw new Error("Falha ao adicionar nota")
      }
    } catch (err: any) {
      toast.error(`Erro: ${err.message}`)
    }
  }

  const handleDeleteOrder = async () => {
    if (!order) return
    
    const confirmMessage = order.status === 'cancelado' 
      ? `Tem certeza que deseja excluir permanentemente o pedido #${order.id.slice(0, 8)}?\nEsta ação não pode ser desfeita.`
      : `Tem certeza que deseja cancelar e excluir o pedido #${order.id.slice(0, 8)}?\nEsta ação não pode ser desfeita.`
    
    if (!confirm(confirmMessage)) {
      return
    }
    
    try {
      await ordersAdminAPI.delete(order.id)
      toast.success("✅ Pedido excluído com sucesso!")
      router.push("/admin/orders")
      
    } catch (err: any) {
      console.error("❌ Erro ao excluir pedido:", err)
      toast.error(`❌ Erro: ${err.message || "Falha ao excluir pedido"}`)
    }
  }

  const handlePrintOrder = () => {
    window.print()
  }

  const handleCopyOrderId = () => {
    navigator.clipboard.writeText(order?.id || '')
    toast.success("ID copiado para a área de transferência")
  }

  const handleContactCustomer = () => {
    if (!order?.cliente) return
    
    const { email, whatsapp } = order.cliente
    let contactOptions = []
    
    if (email) {
      contactOptions.push(`Email: ${email}`)
    }
    
    if (whatsapp) {
      contactOptions.push(`WhatsApp: ${whatsapp}`)
    }
    
    if (contactOptions.length > 0) {
      alert(`Contatar cliente:\n${contactOptions.join('\n')}`)
    } else {
      alert("Nenhum contato disponível para este cliente")
    }
  }

  const renderEndereco = () => {
    const endereco = order?.endereco_entrega_cliente 
      ? parseEnderecoEntrega(order.endereco_entrega_cliente)
      : order?.endereco_entrega 
      ? parseEnderecoEntrega(order.endereco_entrega)
      : null
    
    if (!endereco) {
      return <p className="text-muted-foreground italic">Endereço não especificado</p>
    }
    
    return (
      <div className="space-y-3">
        <div className="flex items-start gap-2">
          <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <p className="font-medium">
              {endereco.rua}, {endereco.numero}
              {endereco.complemento && ` - ${endereco.complemento}`}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              {endereco.bairro}, {endereco.cidade} - {endereco.estado}
            </p>
            <p className="text-sm text-muted-foreground">CEP: {endereco.cep}</p>
          </div>
        </div>
        
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={() => {
            const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              `${endereco.rua} ${endereco.numero}, ${endereco.bairro}, ${endereco.cidade} - ${endereco.estado}`
            )}`
            window.open(mapsUrl, '_blank')
          }}
        >
          <ExternalLink className="h-4 w-4 mr-2" />
          Ver no Google Maps
        </Button>
      </div>
    )
  }

  const renderProducts = () => {
    const items = order?.itens || order?.pedido_itens || []
    
    if (items.length === 0) {
      return (
        <div className="text-center py-8 border rounded-lg">
          <Package className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">Nenhum produto encontrado</p>
        </div>
      )
    }

    return (
      <div className="space-y-3">
        {items.map((item, index) => {
          const subtotal = item.subtotal || (item.quantidade * (item.preco || 0))
          const productName = item.produto?.nome || `Produto ${item.produto_id?.slice(0, 8) || 'ID'}`
          const productImage = item.produto?.produto_midias?.[0]?.url
          
          return (
            <div key={item.id || index} className="p-4 border rounded-lg hover:bg-muted/50 transition-colors">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  {productImage ? (
                    <div className="h-16 w-16 rounded-lg overflow-hidden bg-muted">
                      <img 
                        src={productImage} 
                        alt={productName}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="h-16 w-16 rounded-lg bg-muted flex items-center justify-center">
                      <Package className="h-8 w-8 text-muted-foreground" />
                    </div>
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium truncate">{productName}</p>
                      {item.produto?.slug && (
                        <p className="text-sm text-muted-foreground truncate">
                          /{item.produto.slug}
                        </p>
                      )}
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="font-bold text-lg">{formatCurrency(subtotal)}</p>
                    </div>
                  </div>
                  
                  <div className="mt-2 flex flex-wrap gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <span className="font-medium">Quantidade:</span>
                      <span>{item.quantidade}x</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="font-medium">Preço unitário:</span>
                      <span>{formatCurrency(item.preco || 0)}</span>
                    </div>
                    {item.produto_id && (
                      <div className="flex items-center gap-1">
                        <span className="font-medium">ID:</span>
                        <code className="text-xs bg-muted px-1 py-0.5 rounded">
                          {item.produto_id.slice(0, 8)}
                        </code>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  const renderStatusTimeline = () => {
    if (statusHistory.length === 0) {
      return (
        <div className="text-center py-4 text-muted-foreground">
          <History className="h-8 w-8 mx-auto mb-2" />
          <p>Nenhum histórico de status disponível</p>
        </div>
      )
    }

    return (
      <div className="space-y-4">
        {statusHistory.map((history, index) => (
          <div key={history.id || index} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div className={`h-3 w-3 rounded-full ${
                history.status === 'entregue' ? 'bg-green-500' :
                history.status === 'cancelado' ? 'bg-red-500' :
                history.status === 'pendente' ? 'bg-amber-500' :
                'bg-blue-500'
              }`} />
              {index < statusHistory.length - 1 && (
                <div className="h-full w-0.5 bg-muted mt-1" />
              )}
            </div>
            
            <div className="flex-1 pb-4">
              <div className="flex justify-between items-start">
                <div>
                  <Badge variant={getStatusBadgeVariant(history.status)} className="mb-1">
                    {getStatusText(history.status)}
                  </Badge>
                  <p className="text-sm text-muted-foreground">
                    {formatDate(history.created_at, true)}
                  </p>
                </div>
                {history.changed_by && (
                  <span className="text-xs text-muted-foreground">
                    Por: {history.changed_by === 'system' ? 'Sistema' : 'Administrador'}
                  </span>
                )}
              </div>
              
              {history.notas && (
                <p className="text-sm mt-2 bg-muted/50 p-2 rounded">
                  {history.notas}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    )
  }

  const renderActionButtons = () => {
    if (!order) return null
    
    const nextStatus = getNextStatus(order.status)
    const isCancelable = !['cancelado', 'entregue'].includes(order.status)
    const isDeletable = order.status !== 'entregue'

    return (
      <div className="space-y-3">
        {/* Status Actions */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Atualizar Status</Label>
          <div className="grid grid-cols-2 gap-2">
            {nextStatus && (
              <Button
                onClick={() => handleUpdateStatus(nextStatus)}
                disabled={updating}
                className="w-full"
              >
                {updating ? (
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <CheckCircle className="h-4 w-4 mr-2" />
                )}
                {getStatusText(nextStatus)}
              </Button>
            )}
            
            {isCancelable && order.status !== 'cancelado' && (
              <Button
                variant="outline"
                onClick={() => {
                  if (confirm(`Cancelar pedido #${order.id.slice(0, 8)}?`)) {
                    handleUpdateStatus('cancelado')
                  }
                }}
                disabled={updating}
                className="w-full text-destructive hover:text-destructive hover:bg-destructive/10"
              >
                <XCircle className="h-4 w-4 mr-2" />
                Cancelar
              </Button>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Ações Rápidas</Label>
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleContactCustomer}
              className="w-full"
            >
              <MessageSquare className="h-4 w-4 mr-2" />
              Contatar
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAddNoteDialog(true)}
              className="w-full"
            >
              <Edit className="h-4 w-4 mr-2" />
              Nota
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyOrderId}
              className="w-full"
            >
              <Copy className="h-4 w-4 mr-2" />
              Copiar ID
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrintOrder}
              className="w-full"
            >
              <Printer className="h-4 w-4 mr-2" />
              Imprimir
            </Button>
          </div>
        </div>

        {/* Danger Zone */}
        {isDeletable && (
          <div className="space-y-2 pt-4 border-t">
            <Label className="text-sm font-medium text-destructive">Zona de Perigo</Label>
            <Button
              variant="destructive"
              onClick={handleDeleteOrder}
              className="w-full"
            >
              <Trash className="h-4 w-4 mr-2" />
              {order.status === 'cancelado' ? 'Excluir Permanentemente' : 'Cancelar e Excluir'}
            </Button>
          </div>
        )}

        {/* Refresh */}
        <Button
          variant="ghost"
          onClick={loadOrder}
          className="w-full mt-4"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Recarregar Dados
        </Button>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center gap-4">
          <Button 
            variant="outline" 
            size="icon" 
            onClick={() => router.push("/admin/orders")}
            className="flex-shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="space-y-2">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-48" />
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-64 w-full rounded-lg" />
            <Skeleton className="h-48 w-full rounded-lg" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-48 w-full rounded-lg" />
            <Skeleton className="h-32 w-full rounded-lg" />
            <Skeleton className="h-48 w-full rounded-lg" />
          </div>
        </div>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center py-12">
          <AlertCircle className="h-16 w-16 text-destructive mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">
            {error || "Pedido não encontrado"}
          </h2>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            {orderId 
              ? `O pedido #${orderId.slice(0, 8)} não existe ou você não tem permissão para acessá-lo.`
              : 'ID do pedido não especificado.'}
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
          </div>
        </div>
      </div>
    )
  }

  // Calcular estatísticas
  const items = order.itens || order.pedido_itens || []
  const totalItems = items.reduce((sum, item) => sum + (item.quantidade || 0), 0)
  const nextStatus = getNextStatus(order.status)
  const orderAge = calculateOrderAge(order.created_at)
  const hasShipping = order.frete > 0
  const hasDiscount = order.desconto > 0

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
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl md:text-3xl font-bold">
                Pedido #{order.id.slice(0, 8).toUpperCase()}
              </h1>
              <Badge 
                variant={getStatusBadgeVariant(order.status)} 
                className="text-sm"
              >
                <span className="mr-1">{getStatusIcon(order.status)}</span>
                {getStatusText(order.status)}
              </Badge>
              <Badge variant="outline" className="text-sm">
                <Clock className="h-3 w-3 mr-1" />
                {orderAge}
              </Badge>
            </div>
            <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground flex-wrap">
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                Criado em {formatDate(order.created_at, true)}
              </span>
              {order.updated_at !== order.created_at && (
                <span className="flex items-center gap-1">
                  <RefreshCw className="h-3 w-3" />
                  Atualizado em {formatDate(order.updated_at, true)}
                </span>
              )}
            </div>
          </div>
        </div>
        
        {/* Menu de Ações */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              <MoreVertical className="h-4 w-4 mr-2" />
              Ações
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Ações do Pedido</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handlePrintOrder}>
              <Printer className="mr-2 h-4 w-4" />
              Imprimir Pedido
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleCopyOrderId}>
              <Copy className="mr-2 h-4 w-4" />
              Copiar ID
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleContactCustomer}>
              <MessageSquare className="mr-2 h-4 w-4" />
              Contatar Cliente
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setAddNoteDialog(true)}>
              <Edit className="mr-2 h-4 w-4" />
              Adicionar Nota
            </DropdownMenuItem>
            {nextStatus && (
              <DropdownMenuItem onClick={() => handleUpdateStatus(nextStatus)}>
                <CheckCircle className="mr-2 h-4 w-4" />
                {`Marcar como ${getStatusText(nextStatus)}`}
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              onClick={handleDeleteOrder}
              className="text-destructive"
            >
              <Trash className="mr-2 h-4 w-4" />
              Excluir Pedido
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Coluna 1: Informações principais */}
        <div className="lg:col-span-2 space-y-6">
          {/* Resumo do Pedido */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Resumo do Pedido
                </h3>
                <div className="flex items-center gap-3">
                  <Badge variant="outline">
                    {items.length} {items.length === 1 ? 'produto' : 'produtos'}
                  </Badge>
                  <Badge variant="outline">
                    {totalItems} {totalItems === 1 ? 'item' : 'itens'}
                  </Badge>
                </div>
              </div>
              
              {renderProducts()}

              <Separator className="my-6" />
              
              {/* Resumo Financeiro */}
              <div className="space-y-3 max-w-md ml-auto">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">{formatCurrency(order.subtotal)}</span>
                </div>
                
                {hasShipping && (
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Truck className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Frete</span>
                    </div>
                    <span className="font-medium">{formatCurrency(order.frete)}</span>
                  </div>
                )}
                
                {hasDiscount && (
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Desconto</span>
                    <span className="font-medium text-green-600">-{formatCurrency(order.desconto)}</span>
                  </div>
                )}
                
                <Separator />
                
                <div className="flex justify-between items-center text-lg font-bold">
                  <span>Total do Pedido</span>
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5" />
                    <span>{formatCurrency(order.total)}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Informações de Pagamento e Cliente */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Pagamento */}
            <Card>
              <CardContent className="pt-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Pagamento
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Método</p>
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{getPaymentMethodIcon(order.metodo_pagamento)}</span>
                      <p className="font-medium capitalize">
                        {order.metodo_pagamento?.replace('_', ' ') || "Não especificado"}
                      </p>
                    </div>
                  </div>
                  
                  {order.payment_id && (
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">ID do Pagamento</p>
                      <div className="flex items-center gap-2">
                        <code className="text-xs bg-muted px-2 py-1 rounded flex-1 truncate">
                          {order.payment_id}
                        </code>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            navigator.clipboard.writeText(order.payment_id || '')
                            toast.success("ID copiado!")
                          }}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  )}
                  
                  {order.payment_status && (
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Status do Pagamento</p>
                      <Badge variant={order.payment_status === 'approved' ? 'success' : 'outline'}>
                        {order.payment_status}
                      </Badge>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Cliente */}
            <Card>
              <CardContent className="pt-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Cliente
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Nome</p>
                    <p className="font-medium">
                      {order.cliente?.nome || `Cliente ${order.user_id.slice(0, 8)}`}
                    </p>
                  </div>
                  
                  {order.cliente?.email && (
                    <div>
                      <p className="text-sm text-muted-foreground mb-1 flex items-center gap-1">
                        <Mail className="h-3 w-3" />
                        Email
                      </p>
                      <div className="flex items-center gap-2">
                        <p className="font-medium truncate">{order.cliente.email}</p>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => window.location.href = `mailto:${order.cliente?.email}`}
                        >
                          <Send className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  )}
                  
                  {(order.cliente?.whatsapp || order.cliente?.telefone) && (
                    <div>
                      <p className="text-sm text-muted-foreground mb-1 flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        Telefone
                      </p>
                      <div className="flex items-center gap-2">
                        <p className="font-medium">
                          {order.cliente.whatsapp || order.cliente.telefone}
                        </p>
                        {(order.cliente.whatsapp || order.cliente.telefone) && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              const phone = (order.cliente?.whatsapp || order.cliente?.telefone || '').replace(/\D/g, '')
                              window.open(`https://wa.me/55${phone}`, '_blank')
                            }}
                          >
                            <MessageSquare className="h-3 w-3" />
                          </Button>
                        )}
                      </div>
                    </div>
                  )}
                  
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">ID do Cliente</p>
                    <div className="flex items-center gap-2">
                      <code className="text-xs bg-muted px-2 py-1 rounded flex-1 truncate">
                        {order.user_id}
                      </code>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          navigator.clipboard.writeText(order.user_id)
                          toast.success("ID copiado!")
                        }}
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Histórico de Status */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <History className="h-5 w-5" />
                Histórico de Status
              </h3>
              {renderStatusTimeline()}
            </CardContent>
          </Card>
        </div>

        {/* Coluna 2: Informações laterais */}
        <div className="space-y-6">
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
              <h3 className="text-lg font-semibold mb-4">Gerenciamento</h3>
              {renderActionButtons()}
            </CardContent>
          </Card>

          {/* Notas e Observações */}
          {(order.observacoes || order.observacoes) && (
            <Card>
              <CardContent className="pt-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Observações
                </h3>
                <div className="space-y-4">
                  {order.observacoes && (
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Observações do Cliente</p>
                      <div className="bg-muted/50 p-3 rounded">
                        <p className="text-sm whitespace-pre-line">{order.observacoes}</p>
                      </div>
                    </div>
                  )}
                  
                  {order.observacoes && (
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Notas Internas</p>
                      <div className="bg-blue-50 p-3 rounded border border-blue-200">
                        <p className="text-sm whitespace-pre-line">{order.observacoes}</p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Diálogo para adicionar nota */}
      <Dialog open={addNoteDialog} onOpenChange={setAddNoteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adicionar Nota Interna</DialogTitle>
            <DialogDescription>
              Adicione uma nota interna para este pedido. Esta nota será visível apenas para administradores.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Textarea
              placeholder="Digite sua nota aqui..."
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              rows={4}
            />
            <div className="text-sm text-muted-foreground">
              <p>• Esta nota é apenas para administradores</p>
              <p>• O cliente não receberá notificação</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddNoteDialog(false)}>
              Cancelar
            </Button>
            <Button onClick={handleAddNote} disabled={!noteText.trim()}>
              <CheckCircle className="h-4 w-4 mr-2" />
              Salvar Nota
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}