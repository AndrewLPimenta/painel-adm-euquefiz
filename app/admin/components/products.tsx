// components/admin/products.tsx - VERSÃO COMPLETA
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { 
  Plus, Search, MoreHorizontal, Edit, Trash2, X, Link, 
  Image as ImageIcon, Video, Star, Tag, Users, Package,
  Grid3x3, BarChart3, Filter, Download, Upload, Eye,
  Layers, Palette, ImagePlus, Hash, CheckSquare
} from "lucide-react";
import { DataTable } from "./data-table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProductFormModal } from "@/components/ui/product-form-modal";
import { ReviewFormModal } from "@/components/ui/review-form-modal";
import {  SizesFormModal } from "@/components/ui/sizes-form-modal";
import { Badge } from "@/components/ui/badge";
import { 
  productsAPI, 
  categoriesAPI, 
  sizesAPI, 
  reviewsAPI,
  type Product,
  type Category,
  type ProductSize,
  type ProductReview
} from '@/lib/api-products';
import { subcategoriesAPI, type Subcategory } from '@/lib/api-subcategories';
import { Loading } from "./loading";

export function Products() {
  const [activeTab, setActiveTab] = useState("products");
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Estados para modais
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isSizeModalOpen, setIsSizeModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Carregar dados iniciais
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        fetchProducts(),
        fetchCategories(),
        fetchSubcategories(),
      ]);
    } catch (err) {
      console.error("Erro ao carregar dados:", err);
      setError("Erro ao carregar dados. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const result = await productsAPI.getAdmin({ limit: 50 });
      setProducts(result.data || []);
    } catch (err) {
      console.error("Erro ao carregar produtos:", err);
    }
  };

  const fetchCategories = async () => {
    try {
      const result = await categoriesAPI.getAll();
      setCategories(Array.isArray(result) ? result : result.data || []);
    } catch (err) {
      console.error("Erro ao carregar categorias:", err);
    }
  };

  const fetchSubcategories = async () => {
    try {
      const result = await subcategoriesAPI.getAll();
      setSubcategories(Array.isArray(result) ? result : result.data || []);
    } catch (err) {
      console.error("Erro ao carregar subcategorias:", err);
    }
  };

  const handleCreateProduct = () => {
    setSelectedProduct(null);
    setIsProductModalOpen(true);
  };

  const handleEditProduct = (product: Product) => {
    setSelectedProduct(product);
    setIsProductModalOpen(true);
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir este produto?")) return;
    try {
      await productsAPI.delete(id);
      setProducts(products.filter(p => p.id !== id));
      alert("Produto excluído com sucesso!");
    } catch (err) {
      console.error(err);
      alert("Erro ao excluir produto");
    }
  };

  const handleAddReview = (product: Product) => {
    setSelectedProduct(product);
    setIsReviewModalOpen(true);
  };

  const handleManageSizes = (product: Product) => {
    setSelectedProduct(product);
    setIsSizeModalOpen(true);
  };

  // Filtros e estatísticas
  const filteredProducts = products.filter(product =>
    product.nome.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.categorias?.nome.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const stats = {
    total: products.length,
    ativos: products.filter(p => p.status === "ativo").length,
    estoqueBaixo: products.filter(p => p.stats?.estoque_status === "baixo").length,
    estoqueEsgotado: products.filter(p => p.stats?.estoque_status === "esgotado").length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
       <Loading message="Carregando produtos..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gestão de Produtos</h1>
          <p className="text-muted-foreground">
            Gerencie produtos, avaliações, tamanhos e estoques
          </p>
        </div>
        <Button onClick={handleCreateProduct}>
          <Plus className="mr-2 h-4 w-4" /> Novo Produto
        </Button>
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Produtos</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">
              {stats.ativos} ativos
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Estoque Baixo</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{stats.estoqueBaixo}</div>
            <p className="text-xs text-muted-foreground">Precisa reposição</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Esgotados</CardTitle>
            <X className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.estoqueEsgotado}</div>
            <p className="text-xs text-muted-foreground">Sem estoque</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avaliações</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {products.reduce((sum, p) => sum + (p.total_avaliacoes || 0), 0)}
            </div>
            <p className="text-xs text-muted-foreground">Total de avaliações</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-4 w-full md:w-auto">
          <TabsTrigger value="products" className="flex items-center gap-2">
            <Package className="h-4 w-4" /> Produtos
          </TabsTrigger>
          <TabsTrigger value="reviews" className="flex items-center gap-2">
            <Star className="h-4 w-4" /> Avaliações
          </TabsTrigger>
          <TabsTrigger value="sizes" className="flex items-center gap-2">
            <Hash className="h-4 w-4" /> Tamanhos
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" /> Analytics
          </TabsTrigger>
        </TabsList>

        {/* Tab: Produtos */}
        <TabsContent value="products" className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar produtos por nome ou categoria..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Button variant="outline">
              <Filter className="mr-2 h-4 w-4" /> Filtrar
            </Button>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 border rounded-lg">
              <p className="text-muted-foreground mb-4">Nenhum produto encontrado</p>
              <Button onClick={handleCreateProduct}>
                <Plus className="mr-2 h-4 w-4" /> Criar primeiro produto
              </Button>
            </div>
          ) : (
            <DataTable
              columns={[
                {
                  key: "nome",
                  label: "Nome",
                  render: (v: string) => (
                    <div className="font-medium">{v}</div>
                  ),
                },
                {
                  key: "categorias",
                  label: "Categoria",
                  render: (v: any) => (
                    <div>
                      <div className="font-medium">{v?.nome}</div>
                      {v?.subcategorias && (
                        <div className="text-xs text-muted-foreground">
                          {v.subcategorias.nome}
                        </div>
                      )}
                    </div>
                  ),
                },
                {
                  key: "preco",
                  label: "Preço",
                  render: (v: number) => (
                    <div className="font-medium">R$ {v.toFixed(2).replace(".", ",")}</div>
                  ),
                },
                // {
                //   key: "estoque_total",
                //   label: "EstoquUe",
                //   render: (v: number, row: Product) => {
                //     const status = row.stats?.estoque_status;
                //     const color = status === "esgotado" ? "red" :
                //                  status === "baixo" ? "amber" : "green";
                    
                //     return (
                //       <div className="flex items-center gap-2">
                //         <div className={`w-2 h-2 rounded-full bg-${color}-500`} />
                //         <span>{v || 0}</span>
                //       </div>
                //     );
                //   },
                // },
                {
                  key: "avaliacao",
                  label: "Avaliação",
                  render: (v: number) => (
                    <div className="flex items-center gap-1">
                      <Star className="h-3 w-3 fill-current text-amber-500" />
                      <span>{v?.toFixed(1) || "0.0"}</span>
                    </div>
                  ),
                },
                {
                  key: "actions",
                  label: "Ações",
                  render: (_: any, row: Product) => (
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEditProduct(row)}
                        title="Editar produto"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleAddReview(row)}
                        title="Adicionar avaliação"
                      >
                        <Star className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleManageSizes(row)}
                        title="Gerenciar tamanhos"
                      >
                        <Hash className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteProduct(row.id!)}
                        title="Excluir produto"
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ),
                },
              ]}
              data={filteredProducts}
            />
          )}
        </TabsContent>

        {/* Tab: Avaliações */}
        <TabsContent value="reviews">
          <ReviewsTab />
        </TabsContent>

        {/* Tab: Tamanhos */}
        <TabsContent value="sizes">
          <SizesTab />
        </TabsContent>

        {/* Tab: Analytics */}
        <TabsContent value="analytics">
          <AnalyticsTab />
        </TabsContent>
      </Tabs>

      {/* Modais */}
      {isProductModalOpen && (
        <ProductFormModal

          isOpen={isProductModalOpen}
          product={selectedProduct}
          categories={categories}
          subcategories={subcategories}
          onClose={() => {
            setIsProductModalOpen(false);
            setSelectedProduct(null);
          }}
          onSave={async (data: any) => {
            try {
              if (selectedProduct?.id) {
                await productsAPI.update(selectedProduct.id, data);
                alert("Produto atualizado com sucesso!");
              } else {
                await productsAPI.create(data);
                alert("Produto criado com sucesso!");
              }
              setIsProductModalOpen(false);
              setSelectedProduct(null);
              fetchProducts();
            } catch (err) {
              console.error(err);
              alert("Erro ao salvar produto");
            }
          }}
        />
      )}

      {isReviewModalOpen && selectedProduct && (
        <ReviewFormModal
          isOpen={isReviewModalOpen}
          product={selectedProduct}
          onClose={() => {
            setIsReviewModalOpen(false);
            setSelectedProduct(null);
          }}
          onSave={async (data: any) => {
            try {
              await reviewsAPI.createArtificial(selectedProduct.id!, data);
              alert("Avaliação criada com sucesso!");
              setIsReviewModalOpen(false);
              setSelectedProduct(null);
            } catch (err) {
              console.error(err);
              alert("Erro ao criar avaliação");
            }
          }}
        />
      )}

      {isSizeModalOpen && selectedProduct && (
        <SizesFormModal
          isOpen={isSizeModalOpen}
          product={selectedProduct}
          onClose={() => {
            setIsSizeModalOpen(false);
            setSelectedProduct(null);
          }}
          onSave={async (sizes: ProductSize[]) => {
            try {
              // Salvar tamanhos
              for (const size of sizes) {
                if (size.id) {
                  await sizesAPI.update(size.id, size);
                } else {
                  await sizesAPI.create(selectedProduct.id!, {
                    nome: size.nome,
                    estoque: size.estoque,
                    tipo: size.tipo,
                    ordem: size.ordem,
                  });
                }
              }
              alert("Tamanhos salvos com sucesso!");
              setIsSizeModalOpen(false);
              setSelectedProduct(null);
              fetchProducts();
            } catch (err) {
              console.error(err);
              alert("Erro ao salvar tamanhos");
            }
          }}
        />
      )}
    </div>
    
  );
}

function ReviewsTab() {
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const result = await reviewsAPI.getPending({ limit: 50 });
      setReviews(Array.isArray(result) ? result : result.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Avaliações Pendentes</h3>
        <Button variant="outline" size="sm">
          <Download className="mr-2 h-4 w-4" /> Exportar
        </Button>
      </div>
      
      {reviews.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          Nenhuma avaliação pendente
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((review) => (
            <Card key={review.id}>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold">{review.nome_avaliador}</h4>
                      <Badge variant={review.verified_purchase ? "default" : "outline"}>
                        {review.verified_purchase ? "Compra Verificada" : "Sem Compra"}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1 mt-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < review.avaliacao
                              ? "fill-amber-500 text-amber-500"
                              : "text-gray-300"
                          }`}
                        />
                      ))}
                      <span className="ml-2 text-sm">{review.avaliacao}/5</span>
                    </div>
                    <p className="mt-2 text-sm">{review.comentario}</p>
                    {review.foto_url && (
                      <div className="mt-3">
                        <img
                          src={review.foto_url}
                          alt="Foto da avaliação"
                          className="h-20 rounded object-cover"
                        />
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => reviewsAPI.updateStatus(review.id, "ativo")}
                    >
                      Aprovar
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => reviewsAPI.updateStatus(review.id, "rejeitado")}
                    >
                      Rejeitar
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function SizesTab() {
  return (
    <div className="text-center py-8">
      <h3 className="text-lg font-semibold mb-2">Gerenciar Tamanhos</h3>
      <p className="text-muted-foreground">
        Selecione um produto na tabela acima para gerenciar seus tamanhos
      </p>
    </div>
  );
}

function AnalyticsTab() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Produtos por Categoria</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center text-muted-foreground">
            Gráfico de produtos por categoria
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Vendas por Produto</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center text-muted-foreground">
            Gráfico de vendas por produto
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Modais (mantenha os modais do código anterior e adicione os novos)
// ProductFormModal, ReviewFormModal, SizesFormModal