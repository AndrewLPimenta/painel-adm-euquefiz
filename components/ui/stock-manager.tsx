"use client"

import { useState, useEffect } from "react"
import { productsAPI, sizesAPI, type Product, type ProductSize } from "@/lib/api--products"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Progress } from "@/components/ui/progress"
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "sonner"
import { Box, Plus, Minus, RefreshCw, Loader2, Package, AlertTriangle, TrendingUp, TrendingDown } from "lucide-react"
import { cn } from "@/lib/utils"

interface StockManagerProps {
  product: Product
  onUpdate: () => void
}

export function StockManager({ product, onUpdate }: StockManagerProps) {
  const [sizes, setSizes] = useState<ProductSize[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [showAdjustDialog, setShowAdjustDialog] = useState(false)
  const [selectedSize, setSelectedSize] = useState<ProductSize | null>(null)
  
  const [newSize, setNewSize] = useState({
    nome: "",
    tipo: "texto" as 'texto' | 'numero',
    estoque: "0",
    ordem: "0",
  })

  const [adjustment, setAdjustment] = useState({
    quantidade: "",
    operacao: "add" as 'set' | 'add' | 'subtract',
  })

  const totalStock = product.tem_tamanhos
    ? sizes.reduce((acc, s) => acc + s.estoque, 0)
    : product.estoque ?? 0

  useEffect(() => {
    loadSizes()
  }, [product.id])

  const loadSizes = async () => {
    try {
      setLoading(true)
      if (product.tem_tamanhos) {
        const response = await sizesAPI.getByProduct(product.id)
        setSizes(response.data || response || [])
      } else {
        setSizes([])
      }
    } catch (error) {
      console.log("[v0] Error loading sizes:", error)
      toast.error("Erro ao carregar tamanhos")
    } finally {
      setLoading(false)
    }
  }

  const handleAddSize = async () => {
    if (!newSize.nome.trim()) {
      toast.error("Nome do tamanho é obrigatório")
      return
    }

    try {
      setSaving(true)
      await sizesAPI.add(product.id, {
        nome: newSize.nome.trim(),
        tipo: newSize.tipo,
        estoque: parseInt(newSize.estoque) || 0,
        ordem: parseInt(newSize.ordem) || 0,
      })
      toast.success("Tamanho adicionado!")
      setShowAddDialog(false)
      setNewSize({ nome: "", tipo: "texto", estoque: "0", ordem: "0" })
      loadSizes()
      onUpdate()
    } catch (error) {
      console.log("[v0] Error adding size:", error)
      toast.error("Erro ao adicionar tamanho")
    } finally {
      setSaving(false)
    }
  }

  const handleAdjustStock = async () => {
    const quantidade = parseInt(adjustment.quantidade)
    if (isNaN(quantidade) || quantidade <= 0) {
      toast.error("Quantidade deve ser maior que zero")
      return
    }

    try {
      setSaving(true)
      
      if (selectedSize) {
        // Adjust size stock
        await sizesAPI.updateStock(selectedSize.id, {
          estoque: quantidade,
          operacao: adjustment.operacao,
        })
      } else {
        // Adjust product stock
        await productsAPI.updateStock(product.id, {
          estoque: quantidade,
          operacao: adjustment.operacao,
        })
      }

      toast.success("Estoque atualizado!")
      setShowAdjustDialog(false)
      setAdjustment({ quantidade: "", operacao: "add" })
      setSelectedSize(null)
      loadSizes()
      onUpdate()
    } catch (error) {
      console.log("[v0] Error adjusting stock:", error)
      toast.error("Erro ao atualizar estoque")
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteSize = async (sizeId: string) => {
    try {
      await sizesAPI.delete(sizeId)
      toast.success("Tamanho removido!")
      loadSizes()
      onUpdate()
    } catch (error) {
      console.log("[v0] Error deleting size:", error)
      toast.error("Erro ao remover tamanho")
    }
  }

  const openAdjustDialog = (size?: ProductSize) => {
    setSelectedSize(size || null)
    setShowAdjustDialog(true)
  }

  const getStockStatus = (stock: number) => {
    if (stock === 0) return { label: "Esgotado", color: "destructive", icon: AlertTriangle }
    if (stock <= 5) return { label: "Baixo", color: "secondary", icon: TrendingDown }
    return { label: "Normal", color: "default", icon: TrendingUp }
  }

  const stockStatus = getStockStatus(totalStock)

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-32 w-full" />
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Overview Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Box className="h-5 w-5" />
            Visão Geral do Estoque
          </CardTitle>
          <CardDescription>
            Gerenciamento de estoque para {product.nome}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Estoque Total</p>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold">{totalStock}</span>
                <span className="text-muted-foreground">unidades</span>
              </div>
              <Badge variant={stockStatus.color as any} className="mt-2">
                {stockStatus.label}
              </Badge>
            </div>
            
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Status</p>
              <div className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span>Capacidade</span>
                  <span>{totalStock} / 100</span>
                </div>
                <Progress value={Math.min(totalStock, 100)} className="h-2" />
              </div>
              {totalStock <= 5 && totalStock > 0 && (
                <p className="text-xs text-orange-600 flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3" />
                  Estoque baixo! Considere reabastecer.
                </p>
              )}
              {totalStock === 0 && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3" />
                  Produto esgotado!
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Button onClick={() => openAdjustDialog()} className="w-full">
                <RefreshCw className="h-4 w-4 mr-2" />
                Ajustar Estoque
              </Button>
              {product.tem_tamanhos && (
                <Button variant="outline" onClick={() => setShowAddDialog(true)} className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar Tamanho
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sizes Table */}
      {product.tem_tamanhos && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Estoque por Tamanho
            </CardTitle>
            <CardDescription>
              Gerencie o estoque individual de cada tamanho
            </CardDescription>
          </CardHeader>
          <CardContent>
            {sizes.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Package className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>Nenhum tamanho cadastrado</p>
                <p className="text-sm">Adicione tamanhos usando o botão acima</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tamanho</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead className="text-center">Estoque</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sizes
                    .sort((a, b) => a.ordem - b.ordem)
                    .map((size) => {
                      const sizeStatus = getStockStatus(size.estoque)
                      return (
                        <TableRow key={size.id}>
                          <TableCell className="font-medium">{size.nome}</TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {size.tipo === 'texto' ? 'Texto' : 'Número'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className={cn(
                              "font-semibold",
                              size.estoque === 0 && "text-destructive",
                              size.estoque <= 5 && size.estoque > 0 && "text-orange-600"
                            )}>
                              {size.estoque}
                            </span>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant={sizeStatus.color as any}>
                              {sizeStatus.label}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1">
                              <Button 
                                variant="ghost" 
                                size="icon"
                                onClick={() => openAdjustDialog(size)}
                              >
                                <RefreshCw className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      )}

      {/* Add Size Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adicionar Tamanho</DialogTitle>
            <DialogDescription>
              Adicione um novo tamanho ao produto
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="size-name">Nome do Tamanho</Label>
              <Input
                id="size-name"
                placeholder="Ex: P, M, G, 38, 40"
                value={newSize.nome}
                onChange={(e) => setNewSize(prev => ({ ...prev, nome: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Tipo</Label>
              <Select 
                value={newSize.tipo} 
                onValueChange={(value: 'texto' | 'numero') => setNewSize(prev => ({ ...prev, tipo: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="texto">Texto (P, M, G)</SelectItem>
                  <SelectItem value="numero">Número (38, 40, 42)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="size-stock">Estoque Inicial</Label>
                <Input
                  id="size-stock"
                  type="number"
                  min="0"
                  value={newSize.estoque}
                  onChange={(e) => setNewSize(prev => ({ ...prev, estoque: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="size-order">Ordem</Label>
                <Input
                  id="size-order"
                  type="number"
                  min="0"
                  value={newSize.ordem}
                  onChange={(e) => setNewSize(prev => ({ ...prev, ordem: e.target.value }))}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>
              Cancelar
            </Button>
            <Button onClick={handleAddSize} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Adicionar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Adjust Stock Dialog */}
      <Dialog open={showAdjustDialog} onOpenChange={(open) => {
        setShowAdjustDialog(open)
        if (!open) setSelectedSize(null)
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ajustar Estoque</DialogTitle>
            <DialogDescription>
              {selectedSize 
                ? `Ajuste o estoque do tamanho ${selectedSize.nome}`
                : `Ajuste o estoque geral do produto`
              }
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">Estoque Atual</p>
              <p className="text-2xl font-bold">
                {selectedSize ? selectedSize.estoque : product.estoque} unidades
              </p>
            </div>
            <div className="space-y-2">
              <Label>Operação</Label>
              <Select 
                value={adjustment.operacao} 
                onValueChange={(value: 'set' | 'add' | 'subtract') => setAdjustment(prev => ({ ...prev, operacao: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="set">
                    <span className="flex items-center gap-2">
                      <RefreshCw className="h-4 w-4" />
                      Definir valor exato
                    </span>
                  </SelectItem>
                  <SelectItem value="add">
                    <span className="flex items-center gap-2">
                      <Plus className="h-4 w-4 text-green-600" />
                      Adicionar ao estoque
                    </span>
                  </SelectItem>
                  <SelectItem value="subtract">
                    <span className="flex items-center gap-2">
                      <Minus className="h-4 w-4 text-red-600" />
                      Remover do estoque
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="adjust-quantity">Quantidade</Label>
              <Input
                id="adjust-quantity"
                type="number"
                min="0"
                placeholder="0"
                value={adjustment.quantidade}
                onChange={(e) => setAdjustment(prev => ({ ...prev, quantidade: e.target.value }))}
              />
            </div>
            {adjustment.quantidade && parseInt(adjustment.quantidade) > 0 && (
              <div className="p-4 bg-accent rounded-lg">
                <p className="text-sm text-muted-foreground">Novo Estoque</p>
                <p className="text-2xl font-bold">
                  {adjustment.operacao === 'set' 
                    ? parseInt(adjustment.quantidade)
                    : adjustment.operacao === 'add'
                      ? (selectedSize ? selectedSize.estoque : product.estoque ?? 0) + parseInt(adjustment.quantidade)
                      : Math.max(0, (selectedSize ? selectedSize.estoque : product.estoque ?? 0) - parseInt(adjustment.quantidade))
                  } unidades
                </p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAdjustDialog(false)}>
              Cancelar
            </Button>
            <Button onClick={handleAdjustStock} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Atualizar Estoque
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
