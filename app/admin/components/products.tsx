"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Plus, Search, MoreHorizontal, Edit, Trash2, X, Link, Image as ImageIcon, Video } from "lucide-react";
import { DataTable } from "./data-table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { productsAPI, categoriesAPI } from '@/lib/api-products'
import { Loading } from "./loading";

// Tipo corrigido baseado na estrutura do Supabase
type Product = {
  id?: string;
  nome?: string;
  slug?: string;
  descricao?: string;
  descricao_detalhada?: string;
  preco?: number;
  preco_original?: number | null;
  categoria_id?: string;
  status?: string;
  created_at?: string;
  
  // Relacionamentos (vêm do JOIN)
  categorias?: { 
    id: string; 
    nome: string; 
    slug?: string;
    ativa?: boolean;
  };
  
  produto_cores?: Array<{ 
    id?: string; 
    nome: string; 
    produto_id?: string;
  }>;
  
  produto_midias?: Array<{ 
    id?: string;
    tipo: string; 
    url: string; 
    thumbnail?: string;
    produto_id?: string;
  }>;
};

export function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<{ id: string; nome: string }[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [editingLoading, setEditingLoading] = useState(false);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      console.log('🔄 Buscando produtos da API...');
      
      const result = await productsAPI.getAll();
      
      // A API pode retornar diretamente o array ou { data: [] }
      let productsData: Product[] = [];
      
      if (Array.isArray(result)) {
        productsData = result;
      } else if (result && result.data && Array.isArray(result.data)) {
        productsData = result.data;
      } else if (result && Array.isArray(result)) {
        productsData = result;
      }
      
      console.log('📦 Produtos recebidos:', productsData.length);
      
      if (productsData.length > 0) {
        console.log('📊 Estrutura do primeiro produto:', {
          id: productsData[0]?.id,
          nome: productsData[0]?.nome,
          categoria: productsData[0]?.categorias,
          cores: productsData[0]?.produto_cores,
          midias: productsData[0]?.produto_midias
        });
      }
      
      setProducts(productsData);
    } catch (err) {
      console.error('❌ Erro ao carregar produtos:', err);
      setError("Erro ao carregar produtos: " + (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

const fetchCategories = async () => {
  try {
    setLoading(true)
    const response = await categoriesAPI.getAll()

    // 👇 cobre todos os formatos possíveis
    const data =
      Array.isArray(response) ? response :
      Array.isArray(response?.data) ? response.data :
      []

    setCategories(data)
  } catch (err) {
    console.error("Erro ao buscar categorias:", err)
  } finally {
    setLoading(false)
  }
}


  const handleEdit = async (product: Product) => {
    try {
      setEditingLoading(true);
      console.log('🔄 Carregando dados do produto para edição:', product.id);
      
      // Busca os dados completos do produto diretamente da API
      const productData = await productsAPI.getById(product.id!);
      console.log('📦 Dados completos do produto:', productData);
      
      setEditingProduct(productData.data || productData);
      setIsModalOpen(true);
    } catch (err) {
      console.error('❌ Erro ao carregar produto para edição:', err);
      alert('Erro ao carregar dados do produto');
      // Fallback: usa os dados que já temos
      setEditingProduct(product);
      setIsModalOpen(true);
    } finally {
      setEditingLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir este produto?")) return;
    try {
      await productsAPI.delete(id);
      // Atualiza a lista removendo o produto deletado
      setProducts(products.filter((p) => p.id !== id));
      alert("Produto excluído com sucesso!");
    } catch (err) {
      console.error(err);
      alert("Erro ao excluir produto");
    }
  };

  const handleSave = async (data: any) => {
    try {
      setSaving(true);
      console.log('📤 Salvando produto com dados:', data);
      
      // Função para gerar slug correto
      const generateUniqueSlug = (nome: string) => {
        return nome
          .toLowerCase()
          .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9\s-]/g, "")
          .replace(/\s+/g, "-")
          .trim();
      };

      // 1️⃣ Preparar cores - array de strings limpas
      const coresValidas = Array.isArray(data.cores) 
        ? data.cores
            .map((cor: string) => cor.trim())
            .filter((cor: string) => cor.length > 0)
        : [];

      console.log('🎨 Cores válidas para envio:', coresValidas);

      // 2️⃣ Preparar mídias (URLs DIRETAS) - NOVO FORMATO SIMPLIFICADO
      const midiasValidas = (Array.isArray(data.midias) ? data.midias : [])
        .filter((m: any) => {
          // Aceita tanto objetos { url, tipo } quanto strings
          if (typeof m === 'string' && m.trim().length > 0) return true;
          if (m && m.url && m.url.trim().length > 0) return true;
          return false;
        })
        .map((m: any) => {
          // Se for string, converte para objeto
          if (typeof m === 'string') {
            const url = m.trim();
            const isVideo = url.toLowerCase().match(/\.(mp4|webm|mov|avi|mkv)$/);
            return {
              tipo: isVideo ? 'video' : 'imagem',
              url: url,
              thumbnail: url // Usa a mesma URL como thumbnail
            };
          }
          // Se já for objeto, garante o formato correto
          const url = m.url.trim();
          const isVideo = url.toLowerCase().match(/\.(mp4|webm|mov|avi|mkv)$/);
          return {
            tipo: m.tipo || (isVideo ? 'video' : 'imagem'),
            url: url,
            thumbnail: m.thumbnail || url
          };
        });

      console.log('🖼️ Mídias válidas (URLs):', midiasValidas.length);

      // 3️⃣ Preparar o payload COMPLETO
      const payload: any = {
        nome: data.nome,
        slug: generateUniqueSlug(data.nome),
        descricao: data.descricao || null,
        descricao_detalhada: data.descricao_detalhada || null,
        preco: Number(parseFloat(data.preco).toFixed(2)),
        categoria_id: data.categoria_id,
        status: data.status || "ativo",
        cores: coresValidas,
        midias: midiasValidas // ← AGORA SÓ URLs
      };

      // Adiciona preco_original apenas se fornecido
      if (data.preco_original && !isNaN(data.preco_original)) {
        payload.preco_original = Number(parseFloat(data.preco_original).toFixed(2));
      }

      console.log('📦 Payload para API:', payload);

      let result;
      if (editingProduct?.id) {
        // ATUALIZAR PRODUTO EXISTENTE
        console.log(`🔄 Atualizando produto ID: ${editingProduct.id}`);
        result = await productsAPI.update(editingProduct.id, payload);
        console.log('✅ Produto atualizado:', result);
        
        // A API pode retornar { data: produto } ou diretamente o produto
        const updatedProduct = result.data || result;
        
        // Atualiza na lista
        setProducts(products.map((p) => 
          p.id === editingProduct.id ? updatedProduct : p
        ));
        
        alert("Produto atualizado com sucesso!");
      } else {
        // CRIAR NOVO PRODUTO
        console.log('➕ Criando novo produto...');
        
        let attempts = 0;
        const maxAttempts = 3;
        
        while (attempts < maxAttempts) {
          try {
            result = await productsAPI.create(payload);
            console.log('✅ Produto criado com sucesso:', result);
            break;
          } catch (err: any) {
            if (err.message.includes("409") && attempts < maxAttempts - 1) {
              payload.slug = `${payload.slug}-${Date.now().toString().slice(-4)}`;
              attempts++;
              console.log(`🔄 Tentativa ${attempts} com novo slug: ${payload.slug}`);
            } else {
              throw err;
            }
          }
        }
        
        if (result) {
          const newProduct = result.data || result;
          // Adiciona o produto à lista
          setProducts([...products, newProduct]);
          alert("Produto criado com sucesso!");
        }
      }

      setIsModalOpen(false);
      setEditingProduct(null);
      
      // Recarrega dados para garantir consistência
      setTimeout(() => {
        fetchProducts();
      }, 500);
      
    } catch (err: any) {
      console.error("❌ Erro detalhado ao salvar produto:", err);
      
      // Mensagens de erro mais específicas
      if (err.message.includes("409")) {
        alert("Já existe um produto com esse nome/slug. Tente um nome diferente.");
      } else if (err.message.includes("400")) {
        alert("Dados inválidos. Verifique se todos os campos estão corretos.");
      } else if (err.message.includes("401")) {
        alert("Você não tem permissão para realizar esta ação.");
      } else if (err.message.includes("404")) {
        alert("Rota não encontrada. Verifique se o backend está rodando.");
      } else {
        alert(err.message || "Erro ao salvar produto");
      }
    } finally {
      setSaving(false);
    }
  };

  // Função para normalizar os produtos para exibição
  const normalizeProducts = (productsList: Product[]) => {
    return productsList.map(product => ({
      ...product,
      // Garante que as propriedades de relacionamento existam
      categorias: product.categorias || null,
      produto_cores: product.produto_cores || [],
      produto_midias: product.produto_midias || []
    }));
  };

  const filteredProducts = normalizeProducts(products).filter(
    (p) =>
      (p.nome || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.categorias?.nome || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loading />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <p className="text-destructive mb-4">{error}</p>
          <Button 
            onClick={fetchProducts}
            className="px-4 py-2"
          >
            Tentar novamente
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Produtos</h1>
          <p className="text-muted-foreground">
            {products.length} {products.length === 1 ? 'produto' : 'produtos'} encontrados
          </p>
        </div>
        <Button onClick={() => { setEditingProduct(null); setIsModalOpen(true); }}>
          <Plus className="mr-2 h-4 w-4" />Novo Produto
        </Button>
      </div>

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
      </div>

      {products.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 border rounded-lg">
          <p className="text-muted-foreground mb-4">Nenhum produto encontrado</p>
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="mr-2 h-4 w-4" /> Criar primeiro produto
          </Button>
        </div>
      ) : (
        <DataTable columns={[
          { 
            key: "nome", 
            label: "Nome", 
            render: (v: string) => v || "-" 
          },
          { 
            key: "categorias",
            label: "Categoria", 
            render: (v: any) => {
              if (!v) return "-";
              return v.nome || v.Nome || "-";
            }
          },
          { 
            key: "preco", 
            label: "Preço", 
            render: (v: number) => {
              if (v === undefined || v === null) return "-";
              return `R$ ${v.toFixed(2).replace('.', ',')}`;
            }
          },
          { 
            key: "produto_cores",
            label: "Cores", 
            render: (v: Array<{ nome: string }>) => {
              if (!v || !Array.isArray(v) || v.length === 0) return "-";
              return v.map(c => c.nome).join(", ");
            } 
          },
          { 
            key: "produto_midias",
            label: "Mídias", 
            render: (v: Array<any>) => {
              if (!v || !Array.isArray(v) || v.length === 0) return "0";
              return `${v.length}`;
            }
          },
          { 
            key: "status", 
            label: "Status", 
            render: (v: string) => (
              <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                v === "ativo" 
                  ? "bg-green-500/10 text-green-500" 
                  : "bg-red-500/10 text-red-500"
              }`}>
                {v === "ativo" ? "Ativo" : "Inativo"}
              </span>
            )
          },
          { 
            key: "actions", 
            label: "Ações", 
            render: (_: any, row: Product) => (
              <div className="flex justify-end">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" disabled={editingLoading}>
                      {editingLoading ? (
                        <Loading />
                      ) : (
                        <MoreHorizontal className="h-4 w-4" />
                      )}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => handleEdit(row)} disabled={editingLoading}>
                      <Edit className="mr-2 h-4 w-4" /> 
                      {editingLoading ? "Carregando..." : "Editar"}
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => row.id && handleDelete(row.id)} 
                      className="text-destructive"
                      disabled={editingLoading}
                    >
                      <Trash2 className="mr-2 h-4 w-4" /> Excluir
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )
          },
        ]} data={filteredProducts} />
      )}

      {isModalOpen && (
        <ProductFormModal
          isOpen={isModalOpen}
          product={editingProduct}
          categories={categories}
          saving={saving || editingLoading}
          onClose={() => { 
            setIsModalOpen(false); 
            setEditingProduct(null); 
          }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}

// -------------------- Modal do Produto (CORRIGIDO - URLs Diretas) --------------------
function ProductFormModal({ isOpen, onClose, onSave, product, categories, saving }: any) {
  const [formData, setFormData] = useState<any>({
    nome: "",
    descricao: "",
    descricao_detalhada: "",
    preco: "",
    preco_original: "",
    categoria_id: "",
    status: "ativo",
    cores: [""],
    midias: [],
  });

  const [loadingProduct, setLoadingProduct] = useState(false);

  // Carrega os dados do produto quando o modal abre
  useEffect(() => {
    if (isOpen && product?.id) {
      loadProductData();
    } else if (isOpen) {
      // Limpa o form para novo produto
      setFormData({
        nome: "",
        descricao: "",
        descricao_detalhada: "",
        preco: "",
        preco_original: "",
        categoria_id: "",
        status: "ativo",
        cores: [""],
        midias: [],
      });
    }
  }, [isOpen, product]);

  const loadProductData = async () => {
    if (!product?.id) return;
    
    try {
      setLoadingProduct(true);
      console.log('📥 Carregando dados do produto:', product.id);
      
      // Se já temos os dados completos do produto, usa-os
      if (product.produto_cores && product.produto_midias) {
        console.log('✅ Dados já disponíveis no produto:', {
          cores: product.produto_cores,
          midias: product.produto_midias
        });
        
        setFormData({
          nome: product.nome || "",
          descricao: product.descricao || "",
          descricao_detalhada: product.descricao_detalhada || "",
          preco: product.preco || "",
          preco_original: product.preco_original || "",
          categoria_id: product.categoria_id || "",
          status: product.status || "ativo",
          cores: product.produto_cores?.map((c: { nome: string }) => c.nome) || [""],
          midias: product.produto_midias || [],
        });
      } else {
        // Se não temos dados completos, busca da API
        console.log('🔄 Buscando dados completos do produto da API...');
        // Nota: O handleEdit já busca os dados completos antes de abrir o modal
        // Este é apenas um fallback
        setFormData({
          nome: product.nome || "",
          descricao: product.descricao || "",
          descricao_detalhada: product.descricao_detalhada || "",
          preco: product.preco || "",
          preco_original: product.preco_original || "",
          categoria_id: product.categoria_id || "",
          status: product.status || "ativo",
          cores: [""],
          midias: [],
        });
      }
    } catch (err) {
      console.error('❌ Erro ao carregar dados do produto:', err);
    } finally {
      setLoadingProduct(false);
    }
  };

  if (!isOpen) return null;

  // Adicionar nova cor
  const addColorField = () => {
    setFormData({ 
      ...formData, 
      cores: [...formData.cores, ""] 
    });
  };

  // Remover cor
  const removeColorField = (index: number) => {
    if (formData.cores.length <= 1) return;
    const newCores = [...formData.cores];
    newCores.splice(index, 1);
    setFormData({ ...formData, cores: newCores });
  };

  // Atualizar cor específica
  const updateColor = (index: number, value: string) => {
    const newCores = [...formData.cores];
    newCores[index] = value;
    setFormData({ ...formData, cores: newCores });
  };

  // Adicionar nova URL de mídia
  const addMediaUrl = () => {
    setFormData({ 
      ...formData, 
      midias: [...formData.midias, { url: "", tipo: "imagem" }] 
    });
  };

  // Atualizar URL de mídia
  const updateMediaUrl = (index: number, field: string, value: any) => {
    const newMidias = [...formData.midias];
    newMidias[index] = { 
      ...newMidias[index], 
      [field]: value 
    };
    setFormData({ ...formData, midias: newMidias });
  };

  // Remover URL de mídia
  const removeMediaUrl = (index: number) => {
    const newMidias = [...formData.midias];
    newMidias.splice(index, 1);
    setFormData({ ...formData, midias: newMidias });
  };

  const isLoading = saving || loadingProduct;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-background rounded-lg shadow-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">
            {product ? "Editar Produto" : "Novo Produto"}
            {loadingProduct && " (Carregando...)"}
          </h2>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onClose} 
            disabled={isLoading}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {loadingProduct ? (
          <div className="p-12 flex flex-col items-center justify-center">
            <Loading />
            <p className="text-muted-foreground mt-4">Carregando dados do produto...</p>
          </div>
        ) : (
          <form 
            onSubmit={(e) => { 
              e.preventDefault(); 
              
              // Filtrar cores não vazias
              const filteredCores = formData.cores
                .map((cor: string) => cor.trim())
                .filter((cor: string) => cor.length > 0);
              
              onSave({ 
                ...formData, 
                cores: filteredCores.length > 0 ? filteredCores : []
              }); 
            }} 
            className="p-6 space-y-6"
          >
            {/* Informações Básicas */}
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="nome">Nome *</Label>
                  <Input 
                    id="nome"
                    value={formData.nome} 
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })} 
                    required 
                    placeholder="Ex: Camiseta Básica Preta"
                    disabled={isLoading}
                  />
                </div>

                <div>
                  <Label htmlFor="descricao">Descrição *</Label>
                  <Textarea 
                    id="descricao"
                    value={formData.descricao} 
                    onChange={(e) => setFormData({ ...formData, descricao: e.target.value })} 
                    required 
                    rows={3}
                    placeholder="Descrição breve do produto"
                    disabled={isLoading}
                  />
                </div>

                <div>
                  <Label htmlFor="descricao_detalhada">Descrição Detalhada</Label>
                  <Textarea 
                    id="descricao_detalhada"
                    value={formData.descricao_detalhada} 
                    onChange={(e) => setFormData({ ...formData, descricao_detalhada: e.target.value })} 
                    rows={4} 
                    placeholder="Descrição completa, especificações, etc."
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="preco">Preço *</Label>
                    <Input 
                      id="preco"
                      type="number" 
                      step="0.01" 
                      min="0.01"
                      value={formData.preco} 
                      onChange={(e) => setFormData({ ...formData, preco: e.target.value })} 
                      required 
                      placeholder="49.90"
                      disabled={isLoading}
                    />
                  </div>
                  <div>
                    <Label htmlFor="preco_original">Preço Original</Label>
                    <Input 
                      id="preco_original"
                      type="number" 
                      step="0.01" 
                      min="0"
                      value={formData.preco_original} 
                      onChange={(e) => setFormData({ ...formData, preco_original: e.target.value })} 
                      placeholder="59.90"
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="categoria_id">Categoria *</Label>
                  <select
                    id="categoria_id"
                    className="w-full px-3 py-2 border rounded-md bg-background"
                    value={formData.categoria_id}
                    onChange={(e) => setFormData({ ...formData, categoria_id: e.target.value })}
                    required
                    disabled={isLoading}
                  >
                    <option value="">Selecione uma categoria</option>
                    {categories.map((cat: any) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.nome}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label htmlFor="status">Status</Label>
                  <select
                    id="status"
                    className="w-full px-3 py-2 border rounded-md bg-background"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    disabled={isLoading}
                  >
                    <option value="ativo">Ativo</option>
                    <option value="inativo">Inativo</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Seção de Cores */}
            <div className="border-t pt-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <Label className="text-lg font-medium">Cores disponíveis</Label>
                  <p className="text-sm text-muted-foreground">Adicione as cores disponíveis para este produto</p>
                </div>
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm"
                  onClick={addColorField}
                  disabled={isLoading}
                >
                  <Plus className="h-4 w-4 mr-1" /> Adicionar Cor
                </Button>
              </div>
              
              <div className="space-y-2">
                {formData.cores.map((cor: string, index: number) => (
                  <div key={index} className="flex gap-2 items-center">
                    <div className="flex-1">
                      <Input
                        placeholder={`Nome da cor ${index + 1}`}
                        value={cor}
                        onChange={(e) => updateColor(index, e.target.value)}
                        required={index === 0}
                        disabled={isLoading}
                      />
                    </div>
                    {formData.cores.length > 1 && (
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        onClick={() => removeColorField(index)}
                        disabled={isLoading}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                Ex: Preto, Branco, Vermelho, Azul Marinho
              </p>
            </div>

            {/* Seção de Mídias (URLs) */}
            <div className="border-t pt-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <Label className="text-lg font-medium">Mídias do Produto</Label>
                  <p className="text-sm text-muted-foreground">Adicione URLs de imagens e vídeos</p>
                </div>
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm"
                  onClick={addMediaUrl}
                  disabled={isLoading}
                >
                  <Link className="h-4 w-4 mr-1" /> Adicionar URL
                </Button>
              </div>
              
              {/* Campos para URLs */}
              <div className="space-y-3 mb-6">
                {formData.midias.map((midia: any, index: number) => (
                  <div key={index} className="flex gap-2 items-start">
                    <div className="flex-1 grid grid-cols-12 gap-2">
                      <div className="col-span-8">
                        <Input
                          type="url"
                          placeholder="https://exemplo.com/imagem.jpg"
                          value={midia.url || ""}
                          onChange={(e) => updateMediaUrl(index, 'url', e.target.value)}
                          disabled={isLoading}
                          className="w-full"
                        />
                      </div>
                      <div className="col-span-3">
                        <select
                          value={midia.tipo || "imagem"}
                          onChange={(e) => updateMediaUrl(index, 'tipo', e.target.value)}
                          className="w-full px-3 py-2 border rounded bg-background"
                          disabled={isLoading}
                        >
                          <option value="imagem">Imagem</option>
                          <option value="video">Vídeo</option>
                        </select>
                      </div>
                      <div className="col-span-1">
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          onClick={() => removeMediaUrl(index)}
                          disabled={isLoading}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Preview das URLs */}
              {formData.midias.some((m: any) => m && m.url && m.url.trim()) && (
                <div className="mb-6">
                  <Label className="block mb-3">Pré-visualização das Mídias</Label>
                  <div className="grid grid-cols-4 gap-3">
                    {formData.midias.map((midia: any, index: number) => {
                      if (!midia || !midia.url || !midia.url.trim()) return null;
                      
                      const isVideo = midia.tipo === 'video' || 
                                    midia.url.toLowerCase().match(/\.(mp4|webm|mov|avi|mkv)$/);
                      
                      return (
                        <div key={index} className="relative border rounded-lg overflow-hidden group">
                          {isVideo ? (
                            <div className="aspect-square bg-gradient-to-br from-purple-100 to-blue-100 flex flex-col items-center justify-center p-4">
                              <Video className="h-8 w-8 text-purple-600 mb-2" />
                              <span className="text-xs font-medium text-center">Vídeo</span>
                              <span className="text-xs text-gray-500 truncate w-full text-center mt-1">
                                {midia.url.split('/').pop() || "vídeo"}
                              </span>
                            </div>
                          ) : (
                            <div className="aspect-square bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                              <img 
                                src={midia.url} 
                                alt={`Preview ${index + 1}`}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  // Se a imagem não carregar, mostra um placeholder
                                  e.currentTarget.onerror = null;
                                  e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjEwMCIgaGVpZ2h0PSIxMDAiIGZpbGw9IiNFNUU1RTUiLz48cGF0aCBkPSJNNjUgNDVINjBWNjBINDBWNDVIMzVMMzAgNTBWNzBINzBWNTBMNjUgNDVaIiBmaWxsPSIjQjVCNUI1Ii8+PC9zdmc+';
                                }}
                              />
                            </div>
                          )}
                          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-2">
                            <p className="text-xs text-white truncate">
                              {midia.url.split('/').pop()}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Instruções */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <div className="mt-1">
                    <svg className="h-5 w-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-medium text-blue-800">Como adicionar mídias</h4>
                    <ul className="mt-2 text-sm text-blue-700 space-y-1">
                      <li>• Cole a URL completa da imagem ou vídeo</li>
                      <li>• Exemplo de imagem: <code className="text-xs">https://seu-site.com/produtos/camiseta.jpg</code></li>
                      <li>• Exemplo de vídeo: <code className="text-xs">https://seu-site.com/produtos/demonstracao.mp4</code></li>
                      <li>• Você pode usar links da Vercel, Imgur, Cloudinary, Google Drive, etc.</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Botões de Ação */}
            <div className="flex justify-end gap-3 pt-6 border-t">
              <Button 
                type="button" 
                variant="outline" 
                onClick={onClose}
                disabled={isLoading}
                size="lg"
              >
                Cancelar
              </Button>
              <Button 
                type="submit" 
                disabled={isLoading}
                size="lg"
                className="min-w-[140px]"
              >
                {isLoading ? (
                  <>
                    <span className="animate-spin mr-2 h-4 w-4 border-2 border-current border-t-transparent rounded-full"></span>
                    {product ? "Atualizando..." : "Criando..."}
                  </>
                ) : (
                  `${product ? "Atualizar" : "Criar"} Produto`
                )}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
} 