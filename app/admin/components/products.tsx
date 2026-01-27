"use client"

import { useState, useEffect } from "react"
import { ProductList } from "@/components/ui/product-list"
import { ProductForm } from "@/components/ui/product.form"
import { ProductDetails } from "@/components/ui/product-details"
import { ColorManager } from "@/components/ui/color-manager"
import { ReviewsManager } from "@/components/ui/reviews-manager"
import { StockManager }  from "@/components/ui/stock-manager"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Package, Palette, Star, Box, ArrowLeft } from "lucide-react"
import type { Product } from "@/lib/api-products"

export default function Products() {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [activeTab, setActiveTab] = useState("details")
  const [refreshKey, setRefreshKey] = useState(0)

  const handleProductSelect = (product: Product) => {
    setSelectedProduct(product)
    setShowCreateForm(false)
    setActiveTab("details")
  }

  const handleProductCreated = () => {
    setShowCreateForm(false)
    setRefreshKey(prev => prev + 1)
  }

  const handleProductUpdated = () => {
    setRefreshKey(prev => prev + 1)
  }

  const handleBack = () => {
    setSelectedProduct(null)
    setShowCreateForm(false)
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto py-6 px-4">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            {(selectedProduct || showCreateForm) && (
              <Button variant="ghost" size="icon" onClick={handleBack}>
                <ArrowLeft className="h-5 w-5" />
              </Button>
            )}
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                {showCreateForm 
                  ? "Novo Produto" 
                  : selectedProduct 
                    ? selectedProduct.nome 
                    : "Gerenciador de Produtos"}
              </h1>
              <p className="text-muted-foreground text-sm">
                {showCreateForm 
                  ? "Preencha os dados do novo produto"
                  : selectedProduct 
                    ? "Gerencie cores, avaliações e estoque"
                    : "Crie, edite e gerencie seus produtos"}
              </p>
            </div>
          </div>
          {!selectedProduct && !showCreateForm && (
            <Button onClick={() => setShowCreateForm(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Novo Produto
            </Button>
          )}
        </div>

        {showCreateForm ? (
          <ProductForm 
            onSuccess={handleProductCreated} 
            onCancel={() => setShowCreateForm(false)}
          />
        ) : selectedProduct ? (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="details" className="flex items-center gap-2">
                <Package className="h-4 w-4" />
                <span className="hidden sm:inline">Detalhes</span>
              </TabsTrigger>
              <TabsTrigger value="colors" className="flex items-center gap-2">
                <Palette className="h-4 w-4" />
                <span className="hidden sm:inline">Cores</span>
              </TabsTrigger>
              <TabsTrigger value="reviews" className="flex items-center gap-2">
                <Star className="h-4 w-4" />
                <span className="hidden sm:inline">Avaliações</span>
              </TabsTrigger>
              <TabsTrigger value="stock" className="flex items-center gap-2">
                <Box className="h-4 w-4" />
                <span className="hidden sm:inline">Estoque</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="details">
              <ProductDetails 
                product={selectedProduct} 
                onUpdate={handleProductUpdated}
                onProductChange={setSelectedProduct}
              />
            </TabsContent>

            <TabsContent value="colors">
              <ColorManager 
                productId={selectedProduct.id} 
                productName={selectedProduct.nome}
              />
            </TabsContent>

            <TabsContent value="reviews">
              <ReviewsManager 
                productId={selectedProduct.id}
                productName={selectedProduct.nome}
              />
            </TabsContent>

            <TabsContent value="stock">
              <StockManager 
                product={selectedProduct}
                onUpdate={handleProductUpdated}
              />
            </TabsContent>
          </Tabs>
        ) : (
          <ProductList 
            key={refreshKey}
            onSelectProduct={handleProductSelect}
          />
        )}
      </div>
    </main>
  )
}
