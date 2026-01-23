// components/admin/clients.tsx
"use client";

import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Search, RefreshCw, Eye, Edit, Trash2, Download, User, Mail,
  Phone, ShoppingBag, Calendar, TrendingUp, Filter, MoreHorizontal,
  MessageCircle, ShoppingCart, MapPin, Package,
  CheckCircle, CreditCard, Copy
} from "lucide-react";
import {
  adminClientesAPI,
  formatCurrency,
  formatDate,
  formatDateRelative,
  formatSexo,
  getClienteStatus,
  openWhatsApp,
  formatWhatsApp,
  calculateAge,
  type Cliente,
  type ClientesStats,
  type DetalhesCliente
} from '@/lib/api-clients';
import { Loading } from "./loading";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

// Função helper para acessar propriedades do carrinho de forma segura
const getCartItemCount = (cart: { itens_count?: number } | undefined): number => {
  return cart?.itens_count ?? 0;
};

const getCartTotal = (cart: { total?: number } | undefined): number => {
  return cart?.total ?? 0;
};

const getCartItems = (cart: { itens?: any[] } | undefined): any[] => {
  return cart?.itens ?? [];
};

export function Users() {
  // Estados principais
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [stats, setStats] = useState<ClientesStats | null>(null);

  // Estados para modais e detalhes
  const [selectedClient, setSelectedClient] = useState<Cliente | null>(null);
  const [clientDetails, setClientDetails] = useState<DetalhesCliente | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  // Estados para filtros
  const [filters, setFilters] = useState({
    sexo: "",
    minOrders: "",
    minSpent: "",
    dateRange: "",
  });
  const [showFilters, setShowFilters] = useState(false);

  // Carregar dados iniciais
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Carregar clientes e estatísticas em paralelo
      const [clientsResponse, statsResponse] = await Promise.all([
        adminClientesAPI.getAll(),
        adminClientesAPI.getStats()
      ]);

      setClientes(clientsResponse.clients || []);
      setStats(statsResponse);

      toast.success("Dados carregados com sucesso");
    } catch (err: any) {
      console.error("❌ Erro ao carregar dados:", err);
      setError(err.message || "Erro ao carregar dados");
      toast.error("Erro ao carregar dados dos clientes");
    } finally {
      setLoading(false);
    }
  };

  const loadClientDetails = async (clientId: string) => {
    try {
      const details = await adminClientesAPI.getById(clientId);
      setClientDetails(details);

      // Tentar carregar carrinho também
      try {
        const cart = await adminClientesAPI.getCart(clientId);
        if (cart.success && cart.cart) {
          setClientDetails(prev => prev ? {
            ...prev,
            cliente: {
              ...prev.cliente,
              carrinho: {
                itens_count: cart.cart.length,
                total: cart.cart.reduce((sum: number, item: any) =>
                  sum + ((item.produto?.preco || 0) * item.quantidade), 0),
                itens: cart.cart
              }
            }
          } : null);
        }
      } catch (cartErr) {
        console.warn("Não foi possível carregar carrinho:", cartErr);
      }
    } catch (err) {
      console.error("Erro ao carregar detalhes:", err);
      toast.error("Erro ao carregar detalhes do cliente");
    }
  };

  const handleViewDetails = async (cliente: Cliente) => {
    setSelectedClient(cliente);
    setActiveTab("overview");
    setIsDetailsOpen(true);
    await loadClientDetails(cliente.id);
  };

  const handleEditClient = (cliente: Cliente) => {
    setSelectedClient(cliente);
    setIsEditOpen(true);
  };

  const handleViewCart = async (cliente: Cliente) => {
    setSelectedClient(cliente);
    setIsCartOpen(true);
    try {
      const cart = await adminClientesAPI.getCart(cliente.id);
      setClientDetails(prev => prev ? {
        ...prev,
        cliente: {
          ...prev.cliente,
          carrinho: {
            itens_count: cart.cart?.length || 0,
            total: cart.cart?.reduce((sum: number, item: any) =>
              sum + ((item.produto?.preco || 0) * item.quantidade), 0) || 0,
            itens: cart.cart || []
          }
        }
      } : null);
    } catch (err) {
      console.error("Erro ao carregar carrinho:", err);
      toast.error("Erro ao carregar carrinho");
    }
  };

  const getStatusBadge = (status: string): { variant: "default" | "destructive" | "outline" | "secondary" | "success" | "warning"; label: string } => {
    const statusMap: Record<string, { variant: "default" | "destructive" | "outline" | "secondary" | "success" | "warning"; label: string }> = {
      'pendente': { variant: 'outline', label: 'Pendente' },
      'processando': { variant: 'secondary', label: 'Processando' },
      'enviado': { variant: 'default', label: 'Enviado' },
      'entregue': { variant: 'success', label: 'Entregue' },
      'cancelado': { variant: 'destructive', label: 'Cancelado' },
    };

    return statusMap[status] || { variant: 'outline', label: status };
  };

  const handleClearCart = async (clientId: string) => {
    if (!confirm("Tem certeza que deseja limpar o carrinho deste cliente?")) return;

    try {
      await adminClientesAPI.clearCart(clientId);
      toast.success("Carrinho limpo com sucesso");

      // Recarregar detalhes se estiverem abertos
      if (clientDetails?.cliente.id === clientId) {
        loadClientDetails(clientId);
      }
    } catch (err: any) {
      console.error("Erro ao limpar carrinho:", err);
      toast.error("Erro ao limpar carrinho: " + err.message);
    }
  };

  const handleExportCSV = () => {
    const headers = ['Nome', 'Email', 'WhatsApp', 'Sexo', 'Pedidos', 'Total Gasto', 'Cadastro', 'Status'];
    const csvContent = [
      headers.join(','),
      ...clientes.map(c => [
        `"${c.nome}"`,
        c.email,
        c.whatsapp ? `"${c.whatsapp}"` : '',
        c.sexo || '',
        c.pedidos_count,
        c.total_gasto,
        formatDate(c.created_at),
        getClienteStatus(c).texto
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `clientes_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();

    toast.success("Exportação iniciada");
  };

  const handleCopyWhatsApp = (whatsapp: string) => {
    navigator.clipboard.writeText(whatsapp);
    toast.success("WhatsApp copiado para a área de transferência");
  };

  // Filtros e cálculos
  const filteredClientes = useMemo(() => {
    return clientes.filter(cliente => {
      if (!cliente) return false;

      // Filtro de busca
      const searchMatch = searchTerm === "" ||
        cliente.nome?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cliente.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cliente.whatsapp?.includes(searchTerm);

      // Filtro de sexo
      const sexoMatch = !filters.sexo || cliente.sexo === filters.sexo;

      // Filtro de pedidos mínimos
      const ordersMatch = !filters.minOrders ||
        (cliente.pedidos_count || 0) >= parseInt(filters.minOrders);

      // Filtro de gasto mínimo
      const spentMatch = !filters.minSpent ||
        (cliente.total_gasto || 0) >= parseFloat(filters.minSpent);

      return searchMatch && sexoMatch && ordersMatch && spentMatch;
    });
  }, [clientes, searchTerm, filters]);

  // Cálculos para estatísticas
  const clientesComPedido = clientes.filter(c => c.pedidos_count > 0).length;
  const clientesVIP = clientes.filter(c => c.total_gasto > 1000).length;
  const novosClientes30dias = clientes.filter(c => {
    const diffDays = Math.floor((new Date().getTime() - new Date(c.created_at).getTime()) / (1000 * 60 * 60 * 24));
    return diffDays <= 30;
  }).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[600px]">
        <div className="text-center">
          <Loading message="Carregando clientes..." />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gestão de Clientes</h1>
          <p className="text-muted-foreground">
            Gerencie todos os clientes do seu e-commerce
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1 sm:w-auto">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Buscar cliente..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 w-full"
            />
          </div>
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className="gap-2"
          >
            <Filter className="h-4 w-4" />
            Filtros
          </Button>
          <Button
            variant="outline"
            onClick={handleExportCSV}
            className="gap-2"
          >
            <Download className="h-4 w-4" />
            Exportar
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={loadData}
            title="Recarregar"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Filtros avançados */}
      {showFilters && (
        <Card>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <Label htmlFor="sexo-filter">Sexo</Label>
                <select
                  id="sexo-filter"
                  className="w-full p-2 border rounded-md bg-background"
                  value={filters.sexo}
                  onChange={(e) => setFilters({ ...filters, sexo: e.target.value })}
                >
                  <option value="">Todos</option>
                  <option value="masculino">Masculino</option>
                  <option value="feminino">Feminino</option>
                  <option value="outro">Outro</option>
                </select>
              </div>

              <div>
                <Label htmlFor="min-orders">Pedidos Mínimos</Label>
                <Input
                  id="min-orders"
                  type="number"
                  placeholder="Ex: 1"
                  value={filters.minOrders}
                  onChange={(e) => setFilters({ ...filters, minOrders: e.target.value })}
                  min="0"
                />
              </div>

              <div>
                <Label htmlFor="min-spent">Gasto Mínimo (R$)</Label>
                <Input
                  id="min-spent"
                  type="number"
                  placeholder="Ex: 100"
                  value={filters.minSpent}
                  onChange={(e) => setFilters({ ...filters, minSpent: e.target.value })}
                  min="0"
                  step="0.01"
                />
              </div>

              <div>
                <Label htmlFor="date-range">Período</Label>
                <select
                  id="date-range"
                  className="w-full p-2 border rounded-md bg-background"
                  value={filters.dateRange}
                  onChange={(e) => setFilters({ ...filters, dateRange: e.target.value })}
                >
                  <option value="">Todos os tempos</option>
                  <option value="7days">Últimos 7 dias</option>
                  <option value="30days">Últimos 30 dias</option>
                  <option value="90days">Últimos 90 dias</option>
                  <option value="year">Este ano</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Estatísticas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Clientes</p>
                <p className="text-2xl font-bold">{clientes.length}</p>
              </div>
              <div className="p-2 bg-primary/10 rounded-lg">
                <User className="h-5 w-5 text-primary" />
              </div>
            </div>
            <div className="mt-4">
              <div className="flex justify-between text-sm">
                <span>Com pedidos</span>
                <span className="font-medium">{clientesComPedido}</span>
              </div>
              <Progress value={(clientesComPedido / clientes.length) * 100} className="mt-1" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Gasto</p>
                <p className="text-2xl font-bold">
                  {formatCurrency(clientes.reduce((sum, c) => sum + (c.total_gasto || 0), 0))}
                </p>
              </div>
              <div className="p-2 bg-green-500/10 rounded-lg">
                <CreditCard className="h-5 w-5 text-green-500" />
              </div>
            </div>
            {stats && (
              <div className="mt-2 text-sm text-muted-foreground">
                Ticket médio: {formatCurrency(stats.ticket_medio || 0)}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Clientes VIP</p>
                <p className="text-2xl font-bold">{clientesVIP}</p>
              </div>
              <div className="p-2 bg-amber-500/10 rounded-lg">
                <CreditCard className="h-5 w-5 text-amber-500" />
              </div>
            </div>
            <div className="mt-2 text-sm text-muted-foreground">
              Gastaram mais de R$ 1.000
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Novos (30 dias)</p>
                <p className="text-2xl font-bold">{novosClientes30dias}</p>
              </div>
              <div className="p-2 bg-purple-500/10 rounded-lg">
                <TrendingUp className="h-5 w-5 text-purple-500" />
              </div>
            </div>
            <div className="mt-2 text-sm text-muted-foreground">
              {Math.round((novosClientes30dias / clientes.length) * 100)}% do total
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabela de Clientes */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Clientes</CardTitle>
              <CardDescription>
                {filteredClientes.length} de {clientes.length} cliente{clientes.length !== 1 ? 's' : ''}
                {searchTerm && ` encontrados para "${searchTerm}"`}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">
                Ativo: {clientes.filter(c => getClienteStatus(c).texto === 'Ativo').length}
              </Badge>
              <Badge variant="outline" className="text-xs">
                VIP: {clientesVIP}
              </Badge>
              <Badge variant="outline" className="text-xs">
                Novo: {clientes.filter(c => getClienteStatus(c).texto === 'Novo').length}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cliente</TableHead>
                <TableHead>Contato</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Pedidos</TableHead>
                <TableHead>Gasto</TableHead>
                <TableHead>Carrinho</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClientes.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12">
                    <div className="flex flex-col items-center gap-2">
                      <User className="h-12 w-12 text-muted-foreground opacity-50" />
                      <p className="text-muted-foreground">Nenhum cliente encontrado</p>
                      {searchTerm && (
                        <p className="text-sm">Tente buscar com outros termos</p>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredClientes.map((cliente) => {
                  const status = getClienteStatus(cliente);
                  return (
                    <TableRow key={cliente.id} className="hover:bg-muted/50">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <User className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <div className="font-medium">{cliente.nome}</div>
                            <div className="text-xs text-muted-foreground flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {calculateAge(cliente.created_at)}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Mail className="h-3 w-3 text-muted-foreground" />
                            <span className="text-sm truncate max-w-[150px]">{cliente.email}</span>
                          </div>
                          {cliente.whatsapp && (
                            <div className="flex items-center gap-2">
                              <Phone className="h-3 w-3 text-muted-foreground" />
                              <span className="text-sm">{formatWhatsApp(cliente.whatsapp)}</span>
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <Badge variant={status.cor} className="w-fit">
                            <span className="mr-1">{status.icon}</span>
                            {status.texto}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {formatSexo(cliente.sexo)}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <Badge variant={cliente.pedidos_count > 0 ? 'default' : 'outline'} className="w-fit">
                            {cliente.pedidos_count} pedido{cliente.pedidos_count !== 1 ? 's' : ''}
                          </Badge>
                          {cliente.ultimo_pedido && (
                            <div className="text-xs text-muted-foreground">
                              Último: {formatDateRelative(cliente.ultimo_pedido)}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="font-medium">
                            {formatCurrency(cliente.total_gasto || 0)}
                          </div>
                          {cliente.pedidos_count > 0 && (
                            <div className="text-xs text-green-600">
                              Ticket: {formatCurrency((cliente.total_gasto || 0) / cliente.pedidos_count)}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <Badge variant="outline" className="w-fit">
                            <ShoppingCart className="h-3 w-3 mr-1" />
                            {getCartItemCount(cliente.carrinho)} itens
                          </Badge>
                          {cliente.carrinho && cliente.carrinho.total > 0 && (
                            <div className="text-xs text-muted-foreground">
                              {formatCurrency(cliente.carrinho.total)}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleViewDetails(cliente)}>
                                <Eye className="h-4 w-4 mr-2" />
                                Ver detalhes
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleViewCart(cliente)}>
                                <ShoppingCart className="h-4 w-4 mr-2" />
                                Ver carrinho
                              </DropdownMenuItem>
                              {cliente.whatsapp && (
                                <>
                                  <DropdownMenuItem
                                    onClick={() => openWhatsApp(cliente.whatsapp)}
                                  >
                                    <MessageCircle className="h-4 w-4 mr-2" />
                                    Enviar WhatsApp
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() => handleCopyWhatsApp(cliente.whatsapp)}
                                  >
                                    <Copy className="h-4 w-4 mr-2" />
                                    Copiar WhatsApp
                                  </DropdownMenuItem>
                                </>
                              )}
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => handleEditClient(cliente)}>
                                <Edit className="h-4 w-4 mr-2" />
                                Editar cliente
                              </DropdownMenuItem>
                              {cliente.carrinho && cliente.carrinho.itens_count > 0 && (
                                <DropdownMenuItem
                                  onClick={() => handleClearCart(cliente.id)}
                                  className="text-destructive"
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Limpar carrinho
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Modal de Detalhes do Cliente */}
      {selectedClient && clientDetails && (
        <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="h-6 w-6 text-primary" />
                </div>
                <div>
                  {selectedClient.nome}
                  <DialogDescription className="flex items-center gap-2 mt-1">
                    <span>{selectedClient.email}</span>
                    {selectedClient.whatsapp && (
                      <>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {formatWhatsApp(selectedClient.whatsapp)}
                        </span>
                      </>
                    )}
                  </DialogDescription>
                </div>
              </DialogTitle>
            </DialogHeader>

            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview">Visão Geral</TabsTrigger>
                <TabsTrigger value="orders">Pedidos</TabsTrigger>
                <TabsTrigger value="cart">Carrinho</TabsTrigger>
                <TabsTrigger value="activity">Atividade</TabsTrigger>
              </TabsList>

              {/* Aba: Visão Geral */}
              <TabsContent value="overview" className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm font-medium text-muted-foreground">
                        Estatísticas
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <p className="text-sm text-muted-foreground">Total Pedidos</p>
                          <p className="text-2xl font-bold">
                            {clientDetails.estatisticas.total_pedidos}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm text-muted-foreground">Total Gasto</p>
                          <p className="text-2xl font-bold">
                            {formatCurrency(clientDetails.estatisticas.total_gasto)}
                          </p>
                        </div>
                      </div>

                      <Separator />

                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-sm">Pedidos Concluídos</span>
                          <Badge variant="success">
                            {clientDetails.estatisticas.pedidos_concluidos}
                          </Badge>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm">Pedidos Pendentes</span>
                          <Badge variant="warning">
                            {clientDetails.estatisticas.pedidos_pendentes}
                          </Badge>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm">Valor Pendente</span>
                          <span className="font-medium">
                            {formatCurrency(clientDetails.estatisticas.valor_pendente)}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm font-medium text-muted-foreground">
                        Informações
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <p className="text-sm font-medium">Cliente desde</p>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span>{formatDate(selectedClient.created_at, true)}</span>
                        </div>
                      </div>

                      <Separator />

                      <div className="space-y-2">
                        <p className="text-sm font-medium">Última Atualização</p>
                        <div className="flex items-center gap-2">
                          <RefreshCw className="h-4 w-4 text-muted-foreground" />
                          <span>{formatDate(selectedClient.updated_at, true)}</span>
                        </div>
                      </div>

                      <Separator />

                      <div className="space-y-2">
                        <p className="text-sm font-medium">Endereço</p>
                        <div className="flex items-start gap-2">
                          <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                          <span className="text-sm">
                            {selectedClient.endereco || "Não informado"}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm font-medium text-muted-foreground">
                        Status do Carrinho
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {getCartItemCount(clientDetails.cliente.carrinho) > 0 ? (
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="text-sm">Itens no carrinho</span>
                            <Badge variant="default">
                              {getCartItemCount(clientDetails.cliente.carrinho)}
                            </Badge>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm">Valor total</span>
                            <span className="font-bold">
                              {formatCurrency(getCartTotal(clientDetails.cliente.carrinho))}
                            </span>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            className="w-full"
                            onClick={() => setActiveTab("cart")}
                          >
                            <ShoppingCart className="h-4 w-4 mr-2" />
                            Ver carrinho completo
                          </Button>
                          {selectedClient.whatsapp && (
                            <Button
                              variant="default"
                              size="sm"
                              className="w-full"
                              onClick={() => openWhatsApp(
                                selectedClient.whatsapp,
                                `Olá ${selectedClient.nome}! Vi que você tem itens no carrinho. Posso ajudar com algo?`
                              )}
                            >
                              <MessageCircle className="h-4 w-4 mr-2" />
                              Lembrar via WhatsApp
                            </Button>
                          )}
                        </div>
                      ) : (
                        <div className="text-center py-6">
                          <ShoppingCart className="h-12 w-12 mx-auto text-muted-foreground opacity-50" />
                          <p className="mt-2 text-muted-foreground">Carrinho vazio</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Aba: Pedidos */}
              <TabsContent value="orders" className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Histórico de Pedidos</h3>
                  <Badge variant="outline">
                    Total: {clientDetails.pedidos.todos.length}
                  </Badge>
                </div>

                {clientDetails.pedidos.todos.length === 0 ? (
                  <div className="text-center py-8">
                    <Package className="h-12 w-12 mx-auto text-muted-foreground opacity-50" />
                    <p className="mt-2 text-muted-foreground">Nenhum pedido realizado</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {clientDetails.pedidos.todos.map((pedido) => {
                      const statusBadge = getStatusBadge(pedido.status);
                      return (
                        <Card key={pedido.id}>
                          <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">Pedido #{pedido.id.slice(0, 8)}</span>
                                  <Badge variant={statusBadge.variant}>
                                    {statusBadge.label}
                                  </Badge>
                                </div>
                                <div className="text-sm text-muted-foreground">
                                  {formatDate(pedido.created_at, true)}
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="font-bold">{formatCurrency(pedido.total)}</div>
                                <div className="text-xs text-muted-foreground">
                                  {pedido.metodo_pagamento}
                                </div>
                              </div>
                            </div>
                            {pedido.observacoes && (
                              <div className="mt-3 text-sm">
                                <p className="font-medium">Observações:</p>
                                <p className="text-muted-foreground">{pedido.observacoes}</p>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </TabsContent>

              {/* Aba: Carrinho */}
              <TabsContent value="cart" className="space-y-4">
                {getCartItemCount(clientDetails.cliente.carrinho) > 0 ? (
                  <>
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold">Carrinho Atual</h3>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">
                          {getCartItemCount(clientDetails.cliente.carrinho)} itens
                        </Badge>
                        <span className="font-bold">
                          {formatCurrency(getCartTotal(clientDetails.cliente.carrinho))}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {getCartItems(clientDetails.cliente.carrinho).map((item: any) => (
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
                                    <h4 className="font-medium">{item.produto?.nome}</h4>
                                    <p className="text-sm text-muted-foreground">
                                      {formatCurrency(item.produto?.preco || 0)} × {item.quantidade}
                                    </p>
                                  </div>
                                  <div className="text-right">
                                    <div className="font-bold">
                                      {formatCurrency((item.produto?.preco || 0) * item.quantidade)}
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                      ID: {item.id.slice(0, 8)}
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

                    <div className="flex gap-2 pt-4">
                      <Button
                        variant="destructive"
                        onClick={() => handleClearCart(selectedClient.id)}
                        className="flex-1"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Limpar Carrinho
                      </Button>
                      {selectedClient.whatsapp && (
                        <Button
                          variant="default"
                          onClick={() => openWhatsApp(
                            selectedClient.whatsapp,
                            `Olá ${selectedClient.nome}! Vi que você tem itens no carrinho. Posso ajudar com algo?`
                          )}
                          className="flex-1"
                        >
                          <MessageCircle className="h-4 w-4 mr-2" />
                          Enviar WhatsApp
                        </Button>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="text-center py-12">
                    <ShoppingCart className="h-16 w-16 mx-auto text-muted-foreground opacity-50" />
                    <p className="mt-4 text-muted-foreground">Carrinho vazio</p>
                  </div>
                )}
              </TabsContent>

              {/* Aba: Atividade */}
              <TabsContent value="activity" className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>Cliente cadastrado</span>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {formatDate(selectedClient.created_at, true)}
                    </span>
                  </div>

                  {clientDetails.estatisticas.total_pedidos > 0 && (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <ShoppingBag className="h-4 w-4 text-blue-500" />
                        <span>Primeiro pedido realizado</span>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {formatDate(clientDetails.pedidos.todos[clientDetails.pedidos.todos.length - 1]?.created_at, true)}
                      </span>
                    </div>
                  )}

                  {clientDetails.estatisticas.total_gasto > 0 && (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CreditCard className="h-4 w-4 text-purple-500" />
                        <span>Total gasto acumulado</span>
                      </div>
                      <span className="font-medium">
                        {formatCurrency(clientDetails.estatisticas.total_gasto)}
                      </span>
                    </div>
                  )}

                  {getCartItemCount(clientDetails.cliente.carrinho) > 0 && (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <ShoppingCart className="h-4 w-4 text-amber-500" />
                        <span>Itens no carrinho</span>
                      </div>
                      <span className="font-medium">
                        {getCartItemCount(clientDetails.cliente.carrinho)} itens
                      </span>
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>

            <DialogFooter className="flex gap-2">
              {selectedClient.whatsapp && (
                <Button
                  variant="default"
                  onClick={() => openWhatsApp(selectedClient.whatsapp)}
                  className="flex-1"
                >
                  <MessageCircle className="h-4 w-4 mr-2" />
                  WhatsApp
                </Button>
              )}
              <Button
                variant="outline"
                onClick={() => setIsEditOpen(true)}
              >
                <Edit className="h-4 w-4 mr-2" />
                Editar
              </Button>
              <Button variant="outline" onClick={() => setIsDetailsOpen(false)}>
                Fechar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Modal de Edição do Cliente */}

      {selectedClient && (
        <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Editar Cliente</DialogTitle>
              <DialogDescription>
                Atualize as informações do cliente
              </DialogDescription>
            </DialogHeader>

            <form className="space-y-4" onSubmit={async (e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);

              // Converter os valores para os tipos corretos
              const data: Partial<Cliente> = {
                nome: formData.get('nome') as string,
                email: formData.get('email') as string,
                whatsapp: formData.get('whatsapp') as string,
                endereco: formData.get('endereco') as string,
              };

              // Lidar com o campo sexo corretamente
              const sexoValue = formData.get('sexo') as string;
              if (sexoValue === 'masculino' || sexoValue === 'feminino' || sexoValue === 'outro') {
                data.sexo = sexoValue;
              } else if (sexoValue === '') {
                data.sexo = null;
              }

              try {
                await adminClientesAPI.update(selectedClient.id, data);
                toast.success("Cliente atualizado com sucesso");
                setIsEditOpen(false);
                loadData();
              } catch (err: any) {
                toast.error("Erro ao atualizar cliente: " + err.message);
              }
            }}>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="nome">Nome</Label>
                  <Input
                    id="nome"
                    name="nome"
                    defaultValue={selectedClient.nome}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    defaultValue={selectedClient.email}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="whatsapp">WhatsApp</Label>
                  <Input
                    id="whatsapp"
                    name="whatsapp"
                    defaultValue={selectedClient.whatsapp || ''}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sexo">Sexo</Label>
                  <select
                    id="sexo"
                    name="sexo"
                    className="w-full p-2 border rounded-md bg-background"
                    defaultValue={selectedClient.sexo || ''}
                  >
                    <option value="">Selecione</option>
                    <option value="masculino">Masculino</option>
                    <option value="feminino">Feminino</option>
                    <option value="outro">Outro</option>
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="endereco">Endereço</Label>
                <Textarea
                  id="endereco"
                  name="endereco"
                  defaultValue={selectedClient.endereco || ''}
                  rows={3}
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsEditOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit">
                  Salvar Alterações
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}


      {/* Modal do Carrinho (independente) */}
      {selectedClient && isCartOpen && clientDetails && (
        <Dialog open={isCartOpen} onOpenChange={setIsCartOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5" />
                Carrinho de {selectedClient.nome}
              </DialogTitle>
            </DialogHeader>

            {getCartItemCount(clientDetails.cliente.carrinho) > 0 ? (
              <>
                <div className="space-y-3">
                  {getCartItems(clientDetails.cliente.carrinho).map((item: any) => (
                    <Card key={item.id}>
                      <CardContent className="pt-6">
                        <div className="flex items-start gap-3">
                          {item.produto?.produto_midias?.[0]?.url ? (
                            <img
                              src={item.produto.produto_midias[0].url}
                              alt={item.produto.nome}
                              className="h-12 w-12 object-cover rounded"
                            />
                          ) : (
                            <div className="h-12 w-12 bg-muted rounded flex items-center justify-center">
                              <Package className="h-6 w-6 text-muted-foreground" />
                            </div>
                          )}
                          <div className="flex-1">
                            <div className="flex justify-between">
                              <div>
                                <h4 className="font-medium">{item.produto?.nome}</h4>
                                <div className="text-sm text-muted-foreground">
                                  {formatCurrency(item.produto?.preco || 0)} × {item.quantidade}
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="font-bold">
                                  {formatCurrency((item.produto?.preco || 0) * item.quantidade)}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                <div className="border-t pt-4">
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <div className="text-sm text-muted-foreground">Total do carrinho</div>
                      <div className="text-2xl font-bold">
                        {formatCurrency(getCartTotal(clientDetails.cliente.carrinho))}
                      </div>
                    </div>
                    <Badge variant="outline">
                      {getCartItemCount(clientDetails.cliente.carrinho)} itens
                    </Badge>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="destructive"
                      onClick={() => {
                        handleClearCart(selectedClient.id);
                        setIsCartOpen(false);
                      }}
                      className="flex-1"
                    >
                      Limpar Carrinho
                    </Button>
                    <Button
                      variant="default"
                      onClick={() => {
                        setIsCartOpen(false);
                        handleViewDetails(selectedClient);
                      }}
                      className="flex-1"
                    >
                      Ver Detalhes
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-8">
                <ShoppingCart className="h-12 w-12 mx-auto text-muted-foreground opacity-50" />
                <p className="mt-2 text-muted-foreground">Carrinho vazio</p>
              </div>
            )}
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}