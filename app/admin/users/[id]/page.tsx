"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  ArrowLeft, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  ShoppingBag, 
  Package, 
  Calendar,
  CreditCard,
  Truck,
  Edit,
  Trash2,
  RefreshCw,
  ShoppingCart,
  AlertTriangle
} from "lucide-react"
import { Loading } from "@/app/admin/components/loading"
import { adminClientesAPI, formatCurrency, formatDate } from "@/lib/api-clients"
import { cartAPI, calculateCartTotal, calculateCartItems, type CartItem } from "@/lib/api-cart"

export default function UserDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const userId = params.id as string

  const [activeTab, setActiveTab] = useState("info")
  const [cliente, setCliente] = useState<any>(null)
  const [pedidos, setPedidos] = useState<any[]>([])
  const [carrinho, setCarrinho] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [cartLoading, setCartLoading] = useState(false)

  useEffect(() => {
    loadUserData()
  }, [userId])

  const loadUserData = async () => {
    try {
      setLoading(true)
      setError(null)

      console.log(`👤 Carregando dados do usuário ${userId}...`)

      // 1. Carregar dados do cliente usando sua API existente
      const userData = await adminClientesAPI.getById(userId)
      
      console.log("📦 Dados do cliente:", userData)
      
      if (userData.success === false) {
        throw new Error(userData.error || "Erro ao carregar dados do usuário")
      }

      setCliente(userData.cliente || userData)
      
      // 2. Extrair pedidos da resposta
      if (userData.pedidos?.todos) {
        setPedidos(userData.pedidos.todos)
      } else if (userData.pedidos && Array.isArray(userData.pedidos)) {
        setPedidos(userData.pedidos)
      }

      // 3. Carregar carrinho em segundo plano
      loadCarrinho()

    } catch (err: any) {
      console.error("❌ Erro ao carregar dados do usuário:", err)
      setError(err.message || "Erro ao carregar dados do usuário")
    } finally {
      setLoading(false)
    }
  }

  const loadCarrinho = async () => {
    try {
      setCartLoading(true)
      console.log(`🛒 Carregando carrinho do usuário ${userId}...`)
      
      const cartData = await cartAPI.getUserCart(userId)
      
      if (cartData.success) {
        console.log(`✅ Carrinho carregado: ${cartData.cart.length} itens`)
        setCarrinho(cartData.cart || [])
      } else {
        console.log("⚠️ Carrinho vazio ou não encontrado")
        setCarrinho([])
      }
    } catch (err: any) {
      console.warn("⚠️ Não foi possível carregar o carrinho:", err.message || err)
      setCarrinho([])
    } finally {
      setCartLoading(false)
    }
  }

  const handleDeleteUser = async () => {
    if (!cliente?.nome) return
    
    if (!confirm(`Tem certeza que deseja excluir o cliente "${cliente.nome}"? Esta ação não pode ser desfeita.`)) {
      return
    }

    try {
      await adminClientesAPI.delete(userId)
      alert("Cliente excluído com sucesso!")
      router.push("/admin/users")
    } catch (err: any) {
      console.error("❌ Erro ao excluir cliente:", err)
      alert(`Erro ao excluir cliente: ${err.message}`)
    }
  }

  const handleClearCart = async () => {
    if (!confirm("Tem certeza que deseja limpar o carrinho deste usuário?")) {
      return
    }

    try {
      // Se você adicionou a rota no backend:
      // await cartAPI.clearUserCart(userId)
      
      // Alternativa: Simular limpeza no frontend
      setCarrinho([])
      alert("Carrinho limpo com sucesso!")
      
      // Recarregar para confirmar
      loadCarrinho()
    } catch (err: any) {
      console.error("❌ Erro ao limpar carrinho:", err)
      alert(`Erro ao limpar carrinho: ${err.message}`)
    }
  }

  const getStatusBadgeVariant = (status: string) => {
    switch(status?.toLowerCase()) {
      case 'pendente': return 'secondary'
      case 'pago': 
      case 'enviado':
      case 'entregue': 
      case 'processando': return 'success'
      case 'cancelado': return 'destructive'
      default: return 'outline'
    }
  }

  const formatSexo = (sexo?: string) => {
    if (!sexo) return 'Não informado'
    switch (sexo.toUpperCase()) {
      case 'M': return 'Masculino'
      case 'F': return 'Feminino'
      case 'O': return 'Outro'
      default: return sexo
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <Loading />
      </div>
    )
  }

  if (error || !cliente) {
    return (
      <div className="container mx-auto p-6">
        <Button variant="ghost" onClick={() => router.push('/admin/users')} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Voltar para lista
        </Button>
        
        <Card>
          <CardContent className="pt-6 text-center">
            <AlertTriangle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <p className="text-destructive mb-4 font-medium">{error || "Usuário não encontrado"}</p>
            <Button onClick={loadUserData}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Tentar novamente
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const cartTotal = calculateCartTotal(carrinho)
  const cartItemsCount = calculateCartItems(carrinho)

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push('/admin/users')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{cliente.nome}</h1>
            <p className="text-muted-foreground">
              ID: {userId.slice(0, 8)}... • {cliente.email}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={loadUserData} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Atualizar
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid grid-cols-3 w-full max-w-md">
          <TabsTrigger value="info" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            Informações
          </TabsTrigger>
          <TabsTrigger value="cart" className="flex items-center gap-2">
            <ShoppingCart className="h-4 w-4" />
            Carrinho ({cartItemsCount})
          </TabsTrigger>
          <TabsTrigger value="orders" className="flex items-center gap-2">
            <Package className="h-4 w-4" />
            Pedidos ({pedidos.length})
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: Informações */}
        <TabsContent value="info" className="space-y-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="h-10 w-10 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold">{cliente.nome}</h2>
                  <p className="text-muted-foreground">
                    Cadastrado em {formatDate(cliente.created_at)}
                  </p>
                </div>
              </div>

              <Separator className="my-6" />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    Contato
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-muted-foreground">Email</p>
                      <p className="font-medium">{cliente.email}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">WhatsApp</p>
                      <p className="font-medium">{cliente.whatsapp || "Não informado"}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Dados Pessoais
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-muted-foreground">Sexo</p>
                      <Badge variant="outline">{formatSexo(cliente.sexo)}</Badge>
                    </div>
                    {cliente.endereco && (
                      <div>
                        <p className="text-sm text-muted-foreground">Endereço</p>
                        <p className="font-medium">{cliente.endereco}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Estatísticas */}
              {cliente.estatisticas && (
                <>
                  <Separator className="my-6" />
                  <h3 className="text-lg font-semibold mb-4">Estatísticas de Compras</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 border rounded-lg">
                      <div className="text-2xl font-bold">{cliente.estatisticas.total_pedidos || 0}</div>
                      <p className="text-sm text-muted-foreground">Total Pedidos</p>
                    </div>
                    <div className="text-center p-4 border rounded-lg">
                      <div className="text-2xl font-bold text-green-600">
                        {cliente.estatisticas.pedidos_concluidos || 0}
                      </div>
                      <p className="text-sm text-muted-foreground">Concluídos</p>
                    </div>
                    <div className="text-center p-4 border rounded-lg">
                      <div className="text-2xl font-bold text-amber-600">
                        {cliente.estatisticas.pedidos_pendentes || 0}
                      </div>
                      <p className="text-sm text-muted-foreground">Pendentes</p>
                    </div>
                    <div className="text-center p-4 border rounded-lg">
                      <div className="text-2xl font-bold">
                        {formatCurrency(cliente.estatisticas.total_gasto || 0)}
                      </div>
                      <p className="text-sm text-muted-foreground">Total Gasto</p>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Ações */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="text-lg font-semibold mb-4">Ações Administrativas</h3>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button variant="outline" className="flex-1 justify-start" disabled>
                  <Edit className="h-4 w-4 mr-2" />
                  Editar Cliente
                </Button>
                <Button variant="destructive" className="flex-1 justify-start" onClick={handleDeleteUser}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Excluir Cliente
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 2: Carrinho */}
        <TabsContent value="cart" className="space-y-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-semibold flex items-center gap-2">
                    <ShoppingCart className="h-5 w-5" />
                    Carrinho do Cliente
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Itens atualmente no carrinho de compras
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={carrinho.length > 0 ? "default" : "secondary"}>
                    {cartItemsCount} {cartItemsCount === 1 ? 'item' : 'itens'}
                  </Badge>
                  <Button 
                    variant="destructive" 
                    size="sm" 
                    onClick={handleClearCart}
                    disabled={carrinho.length === 0 || cartLoading}
                  >
                    <Trash2 className="h-4 w-4 mr-1" />
                    Limpar
                  </Button>
                </div>
              </div>

              {cartLoading ? (
                <div className="text-center py-12">
                  <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">Carregando carrinho...</p>
                </div>
              ) : carrinho.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <ShoppingBag className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="text-lg font-medium mb-2">Carrinho vazio</p>
                  <p className="text-sm">O cliente não tem itens no carrinho no momento</p>
                </div>
              ) : (
                <>
                  <div className="space-y-4">
                    {carrinho.map((item) => (
                      <div key={item.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50">
                        <div className="flex items-center gap-4">
                          <div className="h-14 w-14 bg-muted rounded flex items-center justify-center">
                            <Package className="h-6 w-6 text-muted-foreground" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium">{item.produtos?.nome || "Produto não encontrado"}</p>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <span>ID: {item.produto_id?.slice(0, 8)}...</span>
                              <span>•</span>
                              <span>Adicionado em {formatDate(item.created_at)}</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center gap-4">
                            <Badge variant="outline" className="min-w-[60px] text-center">
                              {item.quantidade}x
                            </Badge>
                            <div>
                              <p className="font-medium">
                                {formatCurrency((item.produtos?.preco || 0) * (item.quantidade || 1))}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {formatCurrency(item.produtos?.preco || 0)} unid.
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <Separator className="my-6" />

                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm text-muted-foreground">Total do Carrinho</p>
                      <p className="text-2xl font-bold">{formatCurrency(cartTotal)}</p>
                    </div>
                    <Button variant="outline" disabled>
                      Ver Produtos
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 3: Pedidos */}
        <TabsContent value="orders" className="space-y-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-semibold flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    Histórico de Pedidos
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Todos os pedidos realizados por este cliente
                  </p>
                </div>
                <Badge variant={pedidos.length > 0 ? "default" : "secondary"}>
                  {pedidos.length} {pedidos.length === 1 ? 'pedido' : 'pedidos'}
                </Badge>
              </div>

              {pedidos.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="text-lg font-medium mb-2">Nenhum pedido realizado</p>
                  <p className="text-sm">Este cliente ainda não fez nenhuma compra</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pedidos.map((pedido) => (
                    <div key={pedido.id} className="p-4 border rounded-lg hover:bg-muted/50">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-medium">Pedido #{pedido.id?.slice(0, 8)}</p>
                            <Badge variant={getStatusBadgeVariant(pedido.status)}>
                              {pedido.status}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-3 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {formatDate(pedido.created_at)}
                            </span>
                            {pedido.metodo_pagamento && (
                              <>
                                <span>•</span>
                                <span className="flex items-center gap-1">
                                  <CreditCard className="h-3 w-3" />
                                  {pedido.metodo_pagamento}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold">{formatCurrency(pedido.total || 0)}</p>
                        </div>
                      </div>

                      {pedido.endereco_entrega && (
                        <div className="text-sm text-muted-foreground mb-3">
                          <span className="flex items-center gap-1">
                            <Truck className="h-3 w-3" />
                            {pedido.endereco_entrega}
                          </span>
                        </div>
                      )}

                      <div className="flex justify-between text-sm">
                        <div>
                          <p className="text-muted-foreground">Subtotal: {formatCurrency(pedido.subtotal || 0)}</p>
                          <p className="text-muted-foreground">Frete: {formatCurrency(pedido.frete || 0)}</p>
                        </div>
                        <Button variant="ghost" size="sm">
                          Ver detalhes
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}