"use client"

import React from "react"

import { useState, useEffect } from "react"
import { productsAPI, type Product } from "@/lib/api--products"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Search, Package, AlertCircle, Box, Star, Eye } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

interface ProductListProps {
  onSelectProduct: (product: Product) => void
}

export function ProductList({ onSelectProduct }: ProductListProps) {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    loadProducts()
  }, [page])

  const loadProducts = async () => {
    try {
      setLoading(true)
      const response = await productsAPI.getAllAdmin({ 
        page, 
        limit: 12,
        search: search || undefined 
      })
      setProducts(response.data || response.products || [])
      setTotalPages(response.pagination?.totalPages || 1)
    } catch (error) {
      console.log("[v0] Error loading products:", error)
      toast.error("Erro ao carregar produtos")
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setPage(1)
    loadProducts()
  }

  const getStockStatus = (product: Product) => {
    const stock = product.estoque_total ?? product.estoque ?? 0
    if (stock === 0) return { label: "Esgotado", variant: "destructive" as const }
    if (stock <= 5) return { label: "Estoque baixo", variant: "secondary" as const }
    return { label: `${stock} un.`, variant: "outline" as const }
  }

  if (loading && products.length === 0) {
    return (
      <div className="space-y-4">
        <div className="flex gap-2">
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 w-24" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <Skeleton className="aspect-square" />
              <CardHeader className="space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar produtos..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button type="submit">Buscar</Button>
      </form>

      {products.length === 0 ? (
        <Card className="p-12">
          <div className="flex flex-col items-center justify-center text-center">
            <div className="rounded-full bg-muted p-4 mb-4">
              <Package className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold">Nenhum produto encontrado</h3>
            <p className="text-muted-foreground text-sm mt-1">
              Comece criando seu primeiro produto.
            </p>
          </div>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => {
              const stockStatus = getStockStatus(product)
              const mainImage = product.produto_midias?.[0]?.url
              
              return (
                <Card 
                  key={product.id} 
                  className="group overflow-hidden cursor-pointer transition-all hover:shadow-lg hover:border-primary/50"
                  onClick={() => onSelectProduct(product)}
                >
                  <div className="aspect-square relative bg-muted overflow-hidden">
                    {mainImage ? (
                      <img 
                        src={mainImage || "/placeholder.svg"} 
                        alt={product.nome}
                        className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="h-16 w-16 text-muted-foreground/50" />
                      </div>
                    )}
                    <div className="absolute top-2 right-2 flex flex-col gap-1">
                      <Badge variant={product.ativo ? "default" : "secondary"}>
                        {product.ativo ? "Ativo" : "Inativo"}
                      </Badge>
                    </div>
                    <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/5 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                      <Button variant="secondary" size="sm">
                        <Eye className="h-4 w-4 mr-1" />
                        Ver detalhes
                      </Button>
                    </div>
                  </div>
                  <CardHeader className="p-4 pb-2">
                    <CardTitle className="text-base line-clamp-1">{product.nome}</CardTitle>
                    {product.categorias && (
                      <p className="text-xs text-muted-foreground">
                        {product.categorias.nome}
                        {product.subcategorias && ` › ${product.subcategorias.nome}`}
                      </p>
                    )}
                  </CardHeader>
                  <CardContent className="p-4 pt-0">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-lg font-bold">
                          {new Intl.NumberFormat('pt-BR', { 
                            style: 'currency', 
                            currency: 'BRL' 
                          }).format(product.preco)}
                        </p>
                        {product.preco_original && product.preco_original > product.preco && (
                          <p className="text-xs text-muted-foreground line-through">
                            {new Intl.NumberFormat('pt-BR', { 
                              style: 'currency', 
                              currency: 'BRL' 
                            }).format(product.preco_original)}
                          </p>
                        )}
                      </div>
                      <Badge variant={stockStatus.variant}>
                        <Box className="h-3 w-3 mr-1" />
                        {stockStatus.label}
                      </Badge>
                    </div>
                  </CardContent>
                  <CardFooter className="p-4 pt-0 flex gap-2 text-xs text-muted-foreground">
                    {product.produto_cores && product.produto_cores.length > 0 && (
                      <span className="flex items-center gap-1">
                        <div className="flex -space-x-1">
                          {product.produto_cores.slice(0, 3).map((cor, i) => (
                            <div 
                              key={i}
                              className="w-4 h-4 rounded-full border-2 border-background"
                              style={{ backgroundColor: cor.nome.toLowerCase() }}
                            />
                          ))}
                        </div>
                        {product.produto_cores.length > 3 && (
                          <span>+{product.produto_cores.length - 3}</span>
                        )}
                      </span>
                    )}
                    {product.tem_tamanhos && product.produto_tamanhos && (
                      <span>{product.produto_tamanhos.length} tamanhos</span>
                    )}
                  </CardFooter>
                </Card>
              )
            })}
          </div>

          {totalPages > 1 && (
            <div className="flex justify-center gap-2 pt-4">
              <Button 
                variant="outline" 
                disabled={page === 1}
                onClick={() => setPage(p => p - 1)}
              >
                Anterior
              </Button>
              <span className="flex items-center px-4 text-sm text-muted-foreground">
                Página {page} de {totalPages}
              </span>
              <Button 
                variant="outline" 
                disabled={page === totalPages}
                onClick={() => setPage(p => p + 1)}
              >
                Próxima
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
