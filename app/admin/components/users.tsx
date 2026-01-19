"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Search, RefreshCw, Eye, Edit, Trash2, Download, User, Mail, Phone, ShoppingBag, Calendar } from "lucide-react"
import { adminClientesAPI, formatCurrency } from "@/lib/api-clients" 
import { Loading } from "./loading"
import { Badge } from "@/components/ui/badge"

export function Users() {
  const [clientes, setClientes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [stats, setStats] = useState<any>(null)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      console.log("🔍 Carregando clientes via /api/clients...")
      
      // Carrega clientes
      const response = await adminClientesAPI.getAll()
      console.log("📦 Resposta da API:", response)
      
      // Extrai dados da resposta (agora com formato correto)
      let clientesData = []
      
      if (Array.isArray(response)) {
        clientesData = response
      } else if (response && Array.isArray(response.clients)) {
        clientesData = response.clients
      } else if (response && response.data) {
        clientesData = response.data
      }
      
      console.log(`✅ ${clientesData.length} clientes carregados`)
      setClientes(clientesData)
      

      
    } catch (err: any) {
      console.error("❌ Erro ao carregar clientes:", err)
      setError(err.message || "Erro ao carregar clientes")
      setClientes([])
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir este cliente?")) return
    
    try {
      await adminClientesAPI.delete(id)
      setClientes(clientes.filter(c => c.id !== id))
      alert("Cliente excluído com sucesso!")
    } catch (err: any) {
      console.error("Erro ao excluir:", err)
      alert("Erro ao excluir cliente: " + err.message)
    }
  }

  const handleViewDetails = (clienteId: string) => {
    // Abre página de detalhes do cliente
    window.location.href = `/admin/users/${clienteId}`
  }

  const handleExportCSV = async () => {
    try {
      const response = await adminClientesAPI.exportToCSV()
      console.log("Exportado:", response)
      alert("Exportação em desenvolvimento!")
    } catch (err: any) {
      console.error("Erro ao exportar:", err)
      alert("Erro ao exportar: " + err.message)
    }
  }

  // Filtrar clientes pela busca
  const filteredClientes = clientes.filter(cliente => {
    if (!cliente) return false
    
    const nome = cliente.nome || ""
    const email = cliente.email || ""
    const whatsapp = cliente.whatsapp || ""
    
    return (
      nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      whatsapp.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })

  if (loading) return <Loading />
  
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <div className="text-center">
          <p className="text-destructive mb-2 font-medium">{error}</p>
          <p className="text-sm text-muted-foreground mb-4">
            Verifique se você tem permissão de administrador.
          </p>
        </div>
        <Button onClick={loadData} className="gap-2">
          <RefreshCw className="h-4 w-4" />
          Tentar novamente
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Clientes do E-commerce</h1>
          <p className="text-muted-foreground">
            Total: {clientes.length} cliente{clientes.length !== 1 ? 's' : ''}
            {stats && ` • ${stats.total_pedidos || 0} pedidos • ${formatCurrency(stats.total_gasto_real || 0)} gastos`}
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Buscar clientes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 w-[300px]"
            />
          </div>
          <Button 
            variant="outline" 
            onClick={handleExportCSV}
            className="gap-2"
            disabled // Temporariamente desabilitado
          >
            <Download className="h-4 w-4" />
            Exportar
          </Button>
          <Button variant="outline" size="icon" onClick={loadData} title="Recarregar">
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Estatísticas (opcional) */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <User className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{stats.total_clientes || 0}</div>
                  <p className="text-sm text-muted-foreground">Total Clientes</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-500/10 rounded-lg">
                  <User className="h-5 w-5 text-green-500" />
                </div>
                {/* <div>
                  <div className="text-2xl font-bold">{stats.clientes_ativos || 0}</div>
                  <p className="text-sm text-muted-foreground">Clientes Ativos</p>
                </div> */}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-500/10 rounded-lg">
                  <ShoppingBag className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{stats.total_pedidos || 0}</div>
                  <p className="text-sm text-muted-foreground">Total Pedidos</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-500/10 rounded-lg">
                  <Calendar className="h-5 w-5 text-purple-500" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{stats.pedidos_concluidos || 0}</div>
                  <p className="text-sm text-muted-foreground">Pedidos Concluídos</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tabela de Clientes */}
      <Card>
        <CardContent className="pt-6">
          {filteredClientes.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <User className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium mb-2">
                {searchTerm ? `Nenhum cliente encontrado para "${searchTerm}"` : "Nenhum cliente cadastrado"}
              </p>
              <p className="text-sm">
                {searchTerm ? "Tente buscar com outro termo" : "Os clientes aparecerão aqui após se cadastrarem"}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium">Nome</th>
                    <th className="text-left py-3 px-4 font-medium">Email</th>
                    <th className="text-left py-3 px-4 font-medium">WhatsApp</th>
                    <th className="text-left py-3 px-4 font-medium">Sexo</th>
                    <th className="text-left py-3 px-4 font-medium">Pedidos</th>
                    <th className="text-left py-3 px-4 font-medium">Total Gasto</th>
                    <th className="text-left py-3 px-4 font-medium">Cadastrado em</th>
                    <th className="text-left py-3 px-4 font-medium">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredClientes.map((cliente) => (
                    <tr key={cliente.id} className="border-b hover:bg-muted/50 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                            <User className="h-4 w-4 text-primary" />
                          </div>
                          <div>
                            <div className="font-medium">{cliente.nome || "Sem nome"}</div>
                            <div className="text-xs text-muted-foreground">ID: {cliente.id?.slice(0, 8)}...</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <Mail className="h-3 w-3 text-muted-foreground" />
                          {cliente.email || "-"}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <Phone className="h-3 w-3 text-muted-foreground" />
                          {cliente.whatsapp || "-"}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant="outline">
                          {cliente.sexo === 'M' ? 'Masculino' : 
                           cliente.sexo === 'F' ? 'Feminino' : 
                           cliente.sexo || "Não informado"}
                        </Badge>
                      </td>
                      {/* <td className="py-3 px-4">
                        <Badge variant={cliente.ativo ? 'success' : 'destructive'}>
                          {cliente.status || (cliente.ativo ? 'Ativo' : 'Inativo')}
                        </Badge>
                      </td> */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <ShoppingBag className="h-3 w-3 text-muted-foreground" />
                          <Badge variant={cliente.pedidos_count > 0 ? 'default' : 'outline'}>
                            {cliente.pedidos_count || 0}
                          </Badge>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium">
                          {formatCurrency(cliente.total_gasto || 0)}
                        </div>
                        {cliente.valor_pendente > 0 && (
                          <div className="text-xs text-amber-600">
                            + {formatCurrency(cliente.valor_pendente)} pendente
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-3 w-3 text-muted-foreground" />
                          {cliente.created_at ? 
                            new Date(cliente.created_at).toLocaleDateString("pt-BR") : 
                            "-"}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleViewDetails(cliente.id)}
                            title="Ver detalhes"
                            className="h-8 w-8"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => console.log("Editar", cliente.id)}
                            title="Editar"
                            className="h-8 w-8"
                            disabled
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(cliente.id)}
                            title="Excluir"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Rodapé com resumo */}
      {filteredClientes.length > 0 && (
        <div className="text-sm text-muted-foreground flex justify-between items-center">
          <div>
            Mostrando {filteredClientes.length} de {clientes.length} cliente{clientes.length !== 1 ? 's' : ''}
            {searchTerm && ` para "${searchTerm}"`}
          </div>
          {/* <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-green-500"></div>
              <span>Ativo</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-destructive"></div>
              <span>Inativo</span>
            </div>
          </div> */}
        </div>
      )}
    </div>
  )
}