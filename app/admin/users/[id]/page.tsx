// app/admin/users/[id]/page.tsx
"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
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
  AlertTriangle,
  Save,
  X,
  DollarSign,
  PackageCheck,
  Clock,
  TrendingUp,
  Hash,
  Download,
  FileText,
  Printer,
  Users,
  Award,
  MessageCircle,
  Copy,
  CheckCircle,
  XCircle
} from "lucide-react"
import { Loading } from "../../components/loading"
import { 
  adminClientesAPI, 
  formatCurrency, 
  formatDate,
  formatSexo,
  formatWhatsApp,
  openWhatsApp,
  getClienteStatus,
  type Cliente,
  type DetalhesCliente
} from "@/lib/api-clients"
import { toast } from "sonner"

// Funções helper para carrinho (as mesmas do componente Users)
const getCartItemCount = (cart: { itens_count?: number } | undefined): number => {
  return cart?.itens_count ?? 0;
};

const getCartTotal = (cart: { total?: number } | undefined): number => {
  return cart?.total ?? 0;
};

const getCartItems = (cart: { itens?: any[] } | undefined): any[] => {
  return cart?.itens ?? [];
};

export default function UserDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const userId = params.id as string

  const [activeTab, setActiveTab] = useState("info")
  const [cliente, setCliente] = useState<Cliente | null>(null)
  const [clienteDetails, setClienteDetails] = useState<DetalhesCliente | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [editMode, setEditMode] = useState(false)
  const [formData, setFormData] = useState<Partial<Cliente>>({})

  useEffect(() => {
    loadUserData()
  }, [userId])

  const loadUserData = async () => {
    try {
      setLoading(true)
      setError(null)

      console.log(`👤 Carregando dados do usuário ${userId}...`)

      // Carregar dados completos do cliente
      const details = await adminClientesAPI.getById(userId)
      
      console.log("📦 Dados do cliente carregados:", details)
      
      setCliente(details.cliente)
      setClienteDetails(details)
      
      // Preencher formData com os dados do cliente
      setFormData({
        nome: details.cliente.nome,
        email: details.cliente.email,
        whatsapp: details.cliente.whatsapp || '',
        sexo: details.cliente.sexo || undefined,
        endereco: details.cliente.endereco || '',
      })

    } catch (err: any) {
      console.error("❌ Erro ao carregar dados do usuário:", err)
      setError(err.message || "Erro ao carregar dados do usuário")
      toast.error("Não foi possível carregar os dados do cliente")
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteUser = async () => {
    if (!cliente?.nome) return
    
    if (!confirm(`Tem certeza que deseja excluir o cliente "${cliente.nome}"? Esta ação não pode ser desfeita.`)) {
      return
    }

    try {
      await adminClientesAPI.delete(userId)
      toast.success("Cliente excluído com sucesso!")
      router.push("/admin/users")
    } catch (err: any) {
      console.error("❌ Erro ao excluir cliente:", err)
      toast.error(`Erro ao excluir cliente: ${err.message}`)
    }
  }

  const handleClearCart = async () => {
    if (!confirm("Tem certeza que deseja limpar o carrinho deste usuário?")) {
      return
    }

    try {
      await adminClientesAPI.clearCart(userId)
      toast.success("Carrinho limpo com sucesso!")
      // Recarregar dados
      loadUserData()
    } catch (err: any) {
      console.error("❌ Erro ao limpar carrinho:", err)
      toast.error(`Erro ao limpar carrinho: ${err.message}`)
    }
  }

  const handleUpdateCliente = async () => {
    try {
      // Converter o sexo corretamente
      const dataToSend: Partial<Cliente> = {
        nome: formData.nome,
        email: formData.email,
        whatsapp: formData.whatsapp,
        endereco: formData.endereco,
      }

      // Lidar com o campo sexo corretamente
      const sexoValue = formData.sexo as string;
      if (sexoValue === 'masculino' || sexoValue === 'feminino' || sexoValue === 'outro') {
        dataToSend.sexo = sexoValue;
      } else if (sexoValue === '') {
        dataToSend.sexo = null;
      }

      await adminClientesAPI.update(userId, dataToSend)
      setCliente(prev => prev ? { ...prev, ...dataToSend } : null)
      setEditMode(false)
      toast.success("Dados do cliente atualizados com sucesso!")
      loadUserData() // Recarregar para pegar dados atualizados
    } catch (err: any) {
      console.error("❌ Erro ao atualizar cliente:", err)
      toast.error(`Erro ao atualizar cliente: ${err.message}`)
    }
  }

  const handleFormChange = (field: keyof Cliente, value: any) => {
    setFormData({
      ...formData,
      [field]: value
    })
  }

  const getStatusBadge = (status: string): { variant: "default" | "destructive" | "outline" | "secondary" | "success" | "warning"; label: string } => {
    const statusMap: Record<string, { variant: "default" | "destructive" | "outline" | "secondary" | "success" | "warning"; label: string }> = {
      'pendente': { variant: 'outline', label: 'Pendente' },
      'processando': { variant: 'secondary', label: 'Processando' },
      'enviado': { variant: 'default', label: 'Enviado' },
      'entregue': { variant: 'success', label: 'Entregue' },
      'cancelado': { variant: 'destructive', label: 'Cancelado' },
    };

    return statusMap[status] || { variant: 'outline', label: status };
  }

  const handleCopyWhatsApp = (whatsapp: string) => {
    navigator.clipboard.writeText(whatsapp);
    toast.success("WhatsApp copiado para a área de transferência");
  };

  // Calcular estatísticas do carrinho
  const cartItems = clienteDetails?.cliente.carrinho?.itens || []
  const cartTotal = getCartTotal(clienteDetails?.cliente.carrinho)
  const cartItemsCount = getCartItemCount(clienteDetails?.cliente.carrinho)

  // Estatísticas de pedidos
  const pedidos = clienteDetails?.pedidos.todos || []
  const pedidosConcluidos = pedidos.filter(p => 
    ['enviado', 'entregue', 'processando'].includes(p.status?.toLowerCase())
  )
  const pedidosPendentes = pedidos.filter(p => 
    p.status?.toLowerCase() === 'pendente'
  )
  const pedidosCancelados = pedidos.filter(p => 
    p.status?.toLowerCase() === 'cancelado'
  )
  const totalGasto = clienteDetails?.estatisticas.total_gasto || 0
  const ticketMedio = pedidosConcluidos.length > 0 
    ? totalGasto / pedidosConcluidos.length 
    : 0

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[600px]">
        <div className="text-center">
          <Loading />
          <p className="mt-4 text-muted-foreground">Carregando detalhes do cliente...</p>
        </div>
      </div>
    )
  }

  if (error || !cliente || !clienteDetails) {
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

  const clienteStatus = getClienteStatus(cliente)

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
            <div className="flex items-center gap-3 mt-1">
              <p className="text-muted-foreground">
                ID: {userId.slice(0, 8)}... • {cliente.email}
              </p>
              <Badge variant={clienteStatus.cor} className="gap-1">
                <span className="mr-1">{clienteStatus.icon}</span>
                {clienteStatus.texto}
              </Badge>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          {editMode ? (
            <>
              <Button variant="outline" onClick={() => {
                setEditMode(false)
                setFormData({
                  nome: cliente.nome,
                  email: cliente.email,
                  whatsapp: cliente.whatsapp || '',
                  sexo: cliente.sexo || undefined,
                  endereco: cliente.endereco || '',
                })
              }}>
                <X className="h-4 w-4 mr-2" />
                Cancelar
              </Button>
              <Button onClick={handleUpdateCliente}>
                <Save className="h-4 w-4 mr-2" />
                Salvar
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={() => setEditMode(true)}>
                <Edit className="h-4 w-4 mr-2" />
                Editar
              </Button>
              <Button variant="outline" onClick={loadUserData} disabled={loading}>
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Atualizar
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Dashboard de Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Cartão 1: Cliente */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Cliente</p>
                <p className="text-2xl font-bold">{cliente.nome}</p>
              </div>
              <div className="p-2 bg-primary/10 rounded-lg">
                <User className="h-5 w-5 text-primary" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Cadastro:</span>
                <span className="font-medium">{formatDate(cliente.created_at)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Status:</span>
                <Badge variant={clienteStatus.cor}>
                  {clienteStatus.texto}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Cartão 2: Compras */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Compras</p>
                <p className="text-2xl font-bold">{pedidos.length}</p>
              </div>
              <div className="p-2 bg-green-500/10 rounded-lg">
                <TrendingUp className="h-5 w-5 text-green-500" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Concluídos:</span>
                <span className="font-medium text-green-600">{pedidosConcluidos.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Ticket médio:</span>
                <span className="font-medium">{formatCurrency(ticketMedio)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Cartão 3: Valor Gasto */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Valor Gasto</p>
                <p className="text-2xl font-bold">{formatCurrency(totalGasto)}</p>
              </div>
              <div className="p-2 bg-purple-500/10 rounded-lg">
                <DollarSign className="h-5 w-5 text-purple-500" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Pendente:</span>
                <span className="font-medium text-amber-600">
                  {formatCurrency(clienteDetails.estatisticas.valor_pendente)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Cancelado:</span>
                <span className="font-medium text-destructive">
                  {formatCurrency(pedidosCancelados.reduce((sum, p) => sum + (p.total || 0), 0))}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Cartão 4: Carrinho */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Carrinho</p>
                <p className="text-2xl font-bold">{cartItemsCount}</p>
              </div>
              <div className="p-2 bg-amber-500/10 rounded-lg">
                <ShoppingCart className="h-5 w-5 text-amber-500" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Valor total:</span>
                <span className="font-medium">{formatCurrency(cartTotal)}</span>
              </div>
              <div className="flex justify-between">
                <Button 
                  variant="destructive" 
                  size="sm" 
                  onClick={handleClearCart}
                  disabled={cartItemsCount === 0}
                  className="mt-2"
                >
                  <Trash2 className="h-3 w-3 mr-1" />
                  Limpar Carrinho
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid grid-cols-4 w-full max-w-2xl">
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
          <TabsTrigger value="actions" className="flex items-center gap-2">
            <PackageCheck className="h-4 w-4" />
            Ações
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: Informações */}
        <TabsContent value="info" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informações do Cliente</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Coluna 1: Dados Pessoais */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Dados Pessoais
                  </h3>
                  
                  {editMode ? (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="nome">Nome completo</Label>
                        <Input
                          id="nome"
                          value={formData.nome || ''}
                          onChange={(e) => handleFormChange('nome', e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">E-mail</Label>
                        <Input
                          id="email"
                          type="email"
                          value={formData.email || ''}
                          onChange={(e) => handleFormChange('email', e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="whatsapp">WhatsApp</Label>
                        <Input
                          id="whatsapp"
                          value={formData.whatsapp || ''}
                          onChange={(e) => handleFormChange('whatsapp', e.target.value)}
                          placeholder="(11) 99999-9999"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="sexo">Sexo</Label>
                        <select
                          id="sexo"
                          className="w-full p-2 border rounded-md bg-background"
                          value={formData.sexo || ''}
                          onChange={(e) => handleFormChange('sexo', e.target.value)}
                        >
                          <option value="">Selecione</option>
                          <option value="masculino">Masculino</option>
                          <option value="feminino">Feminino</option>
                          <option value="outro">Outro</option>
                        </select>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm text-muted-foreground">Nome</p>
                        <p className="font-medium">{cliente.nome}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">E-mail</p>
                        <p className="font-medium flex items-center gap-2">
                          <Mail className="h-4 w-4" />
                          {cliente.email}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">WhatsApp</p>
                        <p className="font-medium flex items-center gap-2">
                          <Phone className="h-4 w-4" />
                          {cliente.whatsapp ? formatWhatsApp(cliente.whatsapp) : "Não informado"}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Sexo</p>
                        <Badge variant="outline">{formatSexo(cliente.sexo)}</Badge>
                      </div>
                    </div>
                  )}
                </div>

                {/* Coluna 2: Endereço e Data */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    Endereço e Data
                  </h3>
                  
                  {editMode ? (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="endereco">Endereço completo</Label>
                        <Textarea
                          id="endereco"
                          value={formData.endereco || ''}
                          onChange={(e) => handleFormChange('endereco', e.target.value)}
                          placeholder="Rua, número, bairro, cidade - Estado"
                          rows={3}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Data de Cadastro</Label>
                        <p className="text-sm text-muted-foreground">{formatDate(cliente.created_at, true)}</p>
                      </div>
                      <div className="space-y-2">
                        <Label>Última Atualização</Label>
                        <p className="text-sm text-muted-foreground">{formatDate(cliente.updated_at, true)}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm text-muted-foreground">Endereço</p>
                        <p className="font-medium flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          {cliente.endereco || "Não informado"}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Data de Cadastro</p>
                        <p className="font-medium flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          {formatDate(cliente.created_at, true)}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Última Atualização</p>
                        <p className="font-medium flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          {formatDate(cliente.updated_at, true)}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <Separator className="my-6" />

              {/* Estatísticas */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Estatísticas de Compras</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Card>
                    <CardContent className="pt-6 text-center">
                      <div className="text-2xl font-bold text-blue-600">{clienteDetails.estatisticas.total_pedidos}</div>
                      <p className="text-sm text-muted-foreground">Total Pedidos</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6 text-center">
                      <div className="text-2xl font-bold text-green-600">{clienteDetails.estatisticas.pedidos_concluidos}</div>
                      <p className="text-sm text-muted-foreground">Concluídos</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6 text-center">
                      <div className="text-2xl font-bold text-amber-600">{clienteDetails.estatisticas.pedidos_pendentes}</div>
                      <p className="text-sm text-muted-foreground">Pendentes</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6 text-center">
                      <div className="text-2xl font-bold text-purple-600">{formatCurrency(totalGasto)}</div>
                      <p className="text-sm text-muted-foreground">Total Gasto</p>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        {/* TAB 2: Carrinho */}
        <TabsContent value="cart" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <ShoppingCart className="h-5 w-5" />
                  Carrinho do Cliente
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Badge variant={cartItemsCount > 0 ? "default" : "secondary"}>
                    {cartItemsCount} {cartItemsCount === 1 ? 'item' : 'itens'}
                  </Badge>
                  <Button 
                    variant="destructive" 
                    size="sm" 
                    onClick={handleClearCart}
                    disabled={cartItemsCount === 0}
                  >
                    <Trash2 className="h-4 w-4 mr-1" />
                    Limpar Carrinho
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {cartItemsCount === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <ShoppingBag className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="text-lg font-medium mb-2">Carrinho vazio</p>
                  <p className="text-sm">O cliente não tem itens no carrinho no momento</p>
                </div>
              ) : (
                <>
                  <div className="space-y-4">
                    {cartItems.map((item: any) => (
                      <Card key={item.id}>
                        <CardContent className="pt-6">
                          <div className="flex items-start gap-4">
                            {item.produto?.produto_midias?.[0]?.url ? (
                              <img
                                src={item.produto.produto_midias[0].url}
                                alt={item.produto.nome}
                                className="h-16 w-16 object-cover rounded"
                              />
                            ) : (
                              <div className="h-16 w-16 bg-muted rounded flex items-center justify-center">
                                <Package className="h-8 w-8 text-muted-foreground" />
                              </div>
                            )}
                            <div className="flex-1">
                              <div className="flex justify-between">
                                <div>
                                  <h4 className="font-medium">{item.produto?.nome || "Produto não encontrado"}</h4>
                                  <p className="text-sm text-muted-foreground">
                                    {formatCurrency(item.produto?.preco || 0)} × {item.quantidade}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <div className="font-bold">
                                    {formatCurrency((item.produto?.preco || 0) * item.quantidade)}
                                  </div>
                                  <div className="text-xs text-muted-foreground">
                                    ID: {item.id.slice(0, 8)}...
                                  </div>
                                </div>
                              </div>
                              {item.tamanho_id && (
                                <div className="mt-2">
                                  <Badge variant="outline">
                                    Tamanho: {item.tamanho?.nome}
                                  </Badge>
                                </div>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  <Separator className="my-6" />

                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm text-muted-foreground">Total do Carrinho</p>
                      <p className="text-2xl font-bold">{formatCurrency(cartTotal)}</p>
                    </div>
                    <div className="space-x-2">
                      <Button variant="outline">
                        Ver Produtos
                      </Button>
                      {cliente.whatsapp && (
                        <Button onClick={() => openWhatsApp(
                          cliente.whatsapp!,
                          `Olá ${cliente.nome}! Vi que você tem itens no carrinho. Posso ajudar com algo?`
                        )}>
                          <MessageCircle className="h-4 w-4 mr-2" />
                          Enviar WhatsApp
                        </Button>
                      )}
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 3: Pedidos */}
        <TabsContent value="orders" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Histórico de Pedidos
                </CardTitle>
                <Badge variant={pedidos.length > 0 ? "default" : "secondary"}>
                  {pedidos.length} {pedidos.length === 1 ? 'pedido' : 'pedidos'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {pedidos.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="text-lg font-medium mb-2">Nenhum pedido realizado</p>
                  <p className="text-sm">Este cliente ainda não fez nenhuma compra</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pedidos.map((pedido) => {
                    const statusBadge = getStatusBadge(pedido.status);
                    return (
                      <Card key={pedido.id} className="hover:shadow-md transition-shadow">
                        <CardContent className="pt-6">
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <div className="flex items-center gap-2 mb-2">
                                <p className="font-medium">Pedido #{pedido.id?.slice(0, 8)}</p>
                                <Badge variant={statusBadge.variant}>
                                  {statusBadge.label}
                                </Badge>
                              </div>
                              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <Calendar className="h-3 w-3" />
                                  {formatDate(pedido.created_at, true)}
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
                              <p className="text-sm text-muted-foreground">
                                Subtotal: {formatCurrency(pedido.subtotal || 0)}
                              </p>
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
                            <div className="space-y-1">
                              <p className="text-muted-foreground">Frete: {formatCurrency(pedido.frete || 0)}</p>
                              {pedido.observacoes && (
                                <p className="text-muted-foreground">Obs: {pedido.observacoes}</p>
                              )}
                            </div>
                            <Button variant="ghost" size="sm">
                              Ver detalhes
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 4: Ações Admin */}
        <TabsContent value="actions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Ações Administrativas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold mb-2">Gerenciar Cliente</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Ações administrativas avançadas para gerenciamento do cliente.
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Card className="border-red-200 bg-red-50">
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h4 className="font-semibold text-red-700">Excluir Cliente</h4>
                            <p className="text-sm text-red-600">
                              Remove permanentemente o cliente e todos os dados relacionados
                            </p>
                          </div>
                          <Trash2 className="h-5 w-5 text-red-600" />
                        </div>
                        <Button 
                          variant="destructive" 
                          className="w-full"
                          onClick={handleDeleteUser}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Excluir Cliente Permanentemente
                        </Button>
                      </CardContent>
                    </Card>

                    <Card className="border-amber-200 bg-amber-50">
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h4 className="font-semibold text-amber-700">Limpar Carrinho</h4>
                            <p className="text-sm text-amber-600">
                              Remove todos os itens do carrinho do cliente
                            </p>
                          </div>
                          <ShoppingCart className="h-5 w-5 text-amber-600" />
                        </div>
                        <Button 
                          variant="outline" 
                          className="w-full border-amber-300 text-amber-700 hover:bg-amber-100"
                          onClick={handleClearCart}
                          disabled={cartItemsCount === 0}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Limpar Carrinho do Cliente
                        </Button>
                      </CardContent>
                    </Card>
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="text-lg font-semibold mb-2">Exportar Dados</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Exporte os dados do cliente em diferentes formatos.
                  </p>
                  
                  <div className="flex gap-2">
                    <Button variant="outline" className="flex-1">
                      <Download className="h-4 w-4 mr-2" />
                      Exportar CSV
                    </Button>
                    <Button variant="outline" className="flex-1">
                      <FileText className="h-4 w-4 mr-2" />
                      Exportar PDF
                    </Button>
                    <Button variant="outline" className="flex-1">
                      <Printer className="h-4 w-4 mr-2" />
                      Imprimir Relatório
                    </Button>
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="text-lg font-semibold mb-2">Notificações</h3>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">Enviar E-mail de Promoção</p>
                        <p className="text-sm text-muted-foreground">
                          Envia um e-mail personalizado com ofertas
                        </p>
                      </div>
                      <Button size="sm">
                        Enviar
                      </Button>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">Notificação WhatsApp</p>
                        <p className="text-sm text-muted-foreground">
                          Envia uma mensagem via WhatsApp
                        </p>
                      </div>
                      <div className="flex gap-2">
                        {cliente.whatsapp && (
                          <>
                            <Button size="sm" onClick={() => openWhatsApp(cliente.whatsapp)}>
                              <MessageCircle className="h-4 w-4 mr-1" />
                              Enviar
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleCopyWhatsApp(cliente.whatsapp)}>
                              <Copy className="h-4 w-4 mr-1" />
                              Copiar
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}