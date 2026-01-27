"use client"

import { useState } from "react"
import { productsAPI, type Product } from "@/lib/api--products"
import { ProductForm } from "./product.form"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { toast } from "sonner"
import { Edit, Trash2, Package, Calendar, Tag, Loader2, Box, Eye, EyeOff } from "lucide-react"

interface ProductDetailsProps {
  product: Product
  onUpdate: () => void
  onProductChange: (product: Product | null) => void
}

export function ProductDetails({ product, onUpdate, onProductChange }: ProductDetailsProps) {
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [toggling, setToggling] = useState(false)

  const handleDelete = async () => {
    try {
      setDeleting(true)
      await productsAPI.delete(product.id)
      toast.success("Produto excluído com sucesso!")
      onProductChange(null)
      onUpdate()
    } catch (error) {
      console.log("[v0] Error deleting product:", error)
      toast.error("Erro ao excluir produto")
    } finally {
      setDeleting(false)
    }
  }

  const handleToggleActive = async () => {
    try {
      setToggling(true)
      await productsAPI.update(product.id, { ativo: !product.ativo })
      toast.success(product.ativo ? "Produto desativado" : "Produto ativado")
      onProductChange({ ...product, ativo: !product.ativo })
      onUpdate()
    } catch (error) {
      console.log("[v0] Error toggling product:", error)
      toast.error("Erro ao atualizar status")
    } finally {
      setToggling(false)
    }
  }

  const handleEditSuccess = async () => {
    try {
      const updated = await productsAPI.getById(product.id)
      onProductChange(updated.data || updated)
      setEditing(false)
      onUpdate()
    } catch (error) {
      console.log("[v0] Error refreshing product:", error)
    }
  }

  if (editing) {
    return (
      <ProductForm 
        initialData={product}
        onSuccess={handleEditSuccess}
        onCancel={() => setEditing(false)}
      />
    )
  }

  const mainImage = product.produto_midias?.[0]?.url

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-start justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              {product.nome}
              <Badge variant={product.ativo ? "default" : "secondary"}>
                {product.ativo ? "Ativo" : "Inativo"}
              </Badge>
            </CardTitle>
            <CardDescription>
              ID: {product.id}
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleToggleActive} disabled={toggling}>
              {toggling ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : product.ativo ? (
                <>
                  <EyeOff className="h-4 w-4 mr-1" />
                  Desativar
                </>
              ) : (
                <>
                  <Eye className="h-4 w-4 mr-1" />
                  Ativar
                </>
              )}
            </Button>
            <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
              <Edit className="h-4 w-4 mr-1" />
              Editar
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm">
                  <Trash2 className="h-4 w-4 mr-1" />
                  Excluir
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Excluir produto?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Esta ação não pode ser desfeita. O produto "{product.nome}" será permanentemente excluído.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction 
                    onClick={handleDelete}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    disabled={deleting}
                  >
                    {deleting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    Excluir
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <div className="aspect-square rounded-lg bg-muted overflow-hidden">
                {mainImage ? (
                  <img 
                    src={mainImage || "/placeholder.svg"} 
                    alt={product.nome}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Package className="h-24 w-24 text-muted-foreground/30" />
                  </div>
                )}
              </div>
              {product.produto_midias && product.produto_midias.length > 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {product.produto_midias.slice(1, 5).map((media) => (
                    <div key={media.id} className="aspect-square rounded-md bg-muted overflow-hidden">
                      <img 
                        src={media.url || "/placeholder.svg"} 
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-2">Preço</h3>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold">
                    {new Intl.NumberFormat('pt-BR', { 
                      style: 'currency', 
                      currency: 'BRL' 
                    }).format(product.preco)}
                  </span>
                  {product.preco_original && product.preco_original > product.preco && (
                    <span className="text-lg text-muted-foreground line-through">
                      {new Intl.NumberFormat('pt-BR', { 
                        style: 'currency', 
                        currency: 'BRL' 
                      }).format(product.preco_original)}
                    </span>
                  )}
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-1 flex items-center gap-1">
                    <Box className="h-4 w-4" />
                    Estoque
                  </h3>
                  <p className="text-lg font-semibold">
                    {product.estoque_total ?? product.estoque ?? 0} unidades
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-1 flex items-center gap-1">
                    <Tag className="h-4 w-4" />
                    Categoria
                  </h3>
                  <p className="text-lg font-semibold">
                    {product.categorias?.nome || "Sem categoria"}
                  </p>
                  {product.subcategorias && (
                    <p className="text-sm text-muted-foreground">
                      {product.subcategorias.nome}
                    </p>
                  )}
                </div>
              </div>

              <Separator />

              {product.descricao && (
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Descrição</h3>
                  <p className="text-foreground">{product.descricao}</p>
                </div>
              )}

              {product.descricao_detalhada && (
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Descrição Detalhada</h3>
                  <p className="text-foreground whitespace-pre-wrap">{product.descricao_detalhada}</p>
                </div>
              )}

              <Separator />

              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  Criado em: {new Date(product.created_at).toLocaleDateString('pt-BR')}
                </div>
              </div>

              {product.produto_cores && product.produto_cores.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Cores Disponíveis</h3>
                  <div className="flex flex-wrap gap-2">
                    {product.produto_cores.map((cor) => (
                      <Badge key={cor.id} variant="outline" className="gap-1">
                        <div 
                          className="w-3 h-3 rounded-full border"
                          style={{ backgroundColor: cor.nome.toLowerCase() }}
                        />
                        {cor.nome}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {product.tem_tamanhos && product.produto_tamanhos && product.produto_tamanhos.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Tamanhos</h3>
                  <div className="flex flex-wrap gap-2">
                    {product.produto_tamanhos.map((tam) => (
                      <Badge key={tam.id} variant="secondary">
                        {tam.nome} ({tam.estoque} un.)
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
