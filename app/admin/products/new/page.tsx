// app/admin/products/new/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { productsAPI } from "@/lib/api-products";
import { categoriesAPI } from  "@/lib/api-categories";
import { subcategoriesAPI } from "@/lib/api-subcategories";
import {
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  Upload,
  Package,
  Palette,
  Ruler,
  Image as ImageIcon,
  AlertCircle
} from "lucide-react";

interface Category {
  id: string;
  nome: string;
}

interface Subcategory {
  id: string;
  nome: string;
  categoria_id: string;
}

export default function NewProductPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  
  const [formData, setFormData] = useState({
    nome: "",
    preco: "",
    categoria_id: "",
    subcategoria_id: "",
    descricao: "",
    descricao_detalhada: "",
    preco_original: "",
    status: "ativo",
    cores: [] as string[],
    midias: [] as Array<{ url: string; tipo: string; thumbnail?: string }>,
    tamanhos: [] as Array<{ nome: string; estoque: number; ordem: number; tipo: string }>,
  });

  const [newColor, setNewColor] = useState("");
  const [newMedia, setNewMedia] = useState("");
  const [newSize, setNewSize] = useState({
    nome: "",
    estoque: 0,
    ordem: 0,
    tipo: "texto" as "texto" | "numero",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Carregar categorias
  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const response = await categoriesAPI.getAll();
      setCategories(response.data || []);
    } catch (error) {
      console.error("Erro ao carregar categorias:", error);
    }
  };

  const loadSubcategories = async (categoriaId: string) => {
    try {
      const response = await subcategoriesAPI.getAll({ categoria_id: categoriaId });
      setSubcategories(response.data || []);
    } catch (error) {
      console.error("Erro ao carregar subcategorias:", error);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.nome.trim()) newErrors.nome = "Nome é obrigatório";
    if (!formData.preco || parseFloat(formData.preco) <= 0) newErrors.preco = "Preço inválido";
    if (!formData.categoria_id) newErrors.categoria_id = "Categoria é obrigatória";
    
    // Validar tamanhos
    if (formData.tamanhos.length === 0) {
      // Se não tiver tamanhos, adiciona um padrão
      setFormData({
        ...formData,
        tamanhos: [{
          nome: "Único",
          estoque: 0,
          ordem: 0,
          tipo: "texto"
        }]
      });
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      alert("Por favor, corrija os erros antes de continuar");
      return;
    }

    try {
      setSaving(true);
      
      const dataToSend = {
        ...formData,
        preco: parseFloat(formData.preco),
        preco_original: formData.preco_original ? parseFloat(formData.preco_original) : null,
        subcategoria_id: formData.subcategoria_id || null,
      };

      const response = await productsAPI.create(dataToSend);
      
      alert("Produto criado com sucesso!");
      router.push(`/admin/products/${response.data.id}`);
    } catch (error: any) {
      console.error("Erro ao criar produto:", error);
      alert(error.message || "Erro ao criar produto");
    } finally {
      setSaving(false);
    }
  };

  const handleAddColor = () => {
    if (newColor.trim() && !formData.cores.includes(newColor.trim())) {
      setFormData({
        ...formData,
        cores: [...formData.cores, newColor.trim()]
      });
      setNewColor("");
    }
  };

  const handleRemoveColor = (color: string) => {
    setFormData({
      ...formData,
      cores: formData.cores.filter(c => c !== color)
    });
  };

  const handleAddMedia = () => {
    if (newMedia.trim()) {
      const isVideo = newMedia.toLowerCase().match(/\.(mp4|webm|mov|avi)$/);
      setFormData({
        ...formData,
        midias: [
          ...formData.midias,
          {
            url: newMedia.trim(),
            tipo: isVideo ? "video" : "imagem",
            thumbnail: isVideo ? newMedia.trim() : undefined
          }
        ]
      });
      setNewMedia("");
    }
  };

  const handleRemoveMedia = (index: number) => {
    const newMedias = [...formData.midias];
    newMedias.splice(index, 1);
    setFormData({ ...formData, midias: newMedias });
  };

  const handleAddSize = () => {
    if (newSize.nome.trim()) {
      setFormData({
        ...formData,
        tamanhos: [
          ...formData.tamanhos,
          {
            nome: newSize.nome.trim(),
            estoque: newSize.estoque,
            ordem: formData.tamanhos.length,
            tipo: newSize.tipo
          }
        ]
      });
      setNewSize({
        nome: "",
        estoque: 0,
        ordem: formData.tamanhos.length + 1,
        tipo: "texto"
      });
    }
  };

  const handleRemoveSize = (index: number) => {
    const newSizes = [...formData.tamanhos];
    newSizes.splice(index, 1);
    setFormData({ ...formData, tamanhos: newSizes });
  };

  return (
    <div className="min-h-screen bg-background-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/admin/products"
              className="p-2 hover:bg-background-100 rounded-lg"
            >
              <ArrowLeft size={24} />
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Novo Produto</h1>
              <p className="text-gray-600">Preencha os dados do novo produto</p>
            </div>
          </div>
          
          <div className="flex gap-3">
            <button
              onClick={handleSubmit}
              disabled={saving}
              className="px-6 py-2 bg-blue-600 text- rounded-lg flex items-center gap-2 hover:bg-blue-700 disabled:opacity-50"
            >
              <Save size={20} />
              {saving ? "Salvando..." : "Criar Produto"}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Formulário principal */}
        <div className="lg:col-span-2 space-y-6">
          {/* Informações básicas */}
          <div className="bg-background rounded-xl shadow border p-6">
            <h2 className="text-lg font-semibold mb-4">Informações Básicas</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nome do Produto *
                </label>
                <input
                  type="text"
                  value={formData.nome}
                  onChange={(e) => {
                    setFormData({ ...formData, nome: e.target.value });
                    if (errors.nome) setErrors({ ...errors, nome: "" });
                  }}
                  className={`w-full px-3 py-2 border rounded-lg ${
                    errors.nome ? "border-red-500" : ""
                  }`}
                  placeholder="Ex: Camiseta Básica"
                />
                {errors.nome && (
                  <p className="mt-1 text-sm text-red-600">{errors.nome}</p>
                )}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Preço (R$) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.preco}
                    onChange={(e) => {
                      setFormData({ ...formData, preco: e.target.value });
                      if (errors.preco) setErrors({ ...errors, preco: "" });
                    }}
                    className={`w-full px-3 py-2 border rounded-lg ${
                      errors.preco ? "border-red-500" : ""
                    }`}
                    placeholder="99.90"
                  />
                  {errors.preco && (
                    <p className="mt-1 text-sm text-red-600">{errors.preco}</p>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Preço Original (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.preco_original}
                    onChange={(e) => setFormData({ ...formData, preco_original: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                    placeholder="129.90"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Categoria *
                  </label>
                  <select
                    value={formData.categoria_id}
                    onChange={(e) => {
                      setFormData({ 
                        ...formData, 
                        categoria_id: e.target.value,
                        subcategoria_id: "" 
                      });
                      loadSubcategories(e.target.value);
                      if (errors.categoria_id) setErrors({ ...errors, categoria_id: "" });
                    }}
                    className={`w-full px-3 py-2 border rounded-lg ${
                      errors.categoria_id ? "border-red-500" : ""
                    }`}
                  >
                    <option value="">Selecione uma categoria</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.nome}</option>
                    ))}
                  </select>
                  {errors.categoria_id && (
                    <p className="mt-1 text-sm text-red-600">{errors.categoria_id}</p>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Subcategoria
                  </label>
                  <select
                    value={formData.subcategoria_id}
                    onChange={(e) => setFormData({ ...formData, subcategoria_id: e.target.value })}
                    disabled={!formData.categoria_id}
                    className="w-full px-3 py-2 border rounded-lg disabled:bg-background-50"
                  >
                    <option value="">Selecione uma subcategoria</option>
                    {subcategories.map((sub) => (
                      <option key={sub.id} value={sub.id}>{sub.nome}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                >
                  <option value="ativo">Ativo</option>
                  <option value="inativo">Inativo</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Descrição Curta
                </label>
                <textarea
                  value={formData.descricao}
                  onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="Descrição para listagens"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Descrição Detalhada
                </label>
                <textarea
                  value={formData.descricao_detalhada}
                  onChange={(e) => setFormData({ ...formData, descricao_detalhada: e.target.value })}
                  rows={4}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="Descrição completa do produto..."
                />
              </div>
            </div>
          </div>

          {/* Tamanhos */}
          <div className="bg-background rounded-xl shadow border p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Ruler size={20} />
              Tamanhos e Estoque
            </h2>
            
            {/* Adicionar tamanho */}
            <div className="mb-6 p-4 bg-background-50 rounded-lg">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nome *
                  </label>
                  <input
                    type="text"
                    value={newSize.nome}
                    onChange={(e) => setNewSize({ ...newSize, nome: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                    placeholder="Ex: P, M, G"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tipo
                  </label>
                  <select
                    value={newSize.tipo}
                    onChange={(e) => setNewSize({ ...newSize, tipo: e.target.value as any })}
                    className="w-full px-3 py-2 border rounded-lg"
                  >
                    <option value="texto">Texto</option>
                    <option value="numero">Número</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Estoque
                  </label>
                  <input
                    type="number"
                    value={newSize.estoque}
                    onChange={(e) => setNewSize({ ...newSize, estoque: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg"
                    min="0"
                  />
                </div>
                
                <div className="flex items-end">
                  <button
                    onClick={handleAddSize}
                    className="w-full px-4 py-2 bg-blue-600 text- rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2"
                  >
                    <Plus size={20} />
                    Adicionar
                  </button>
                </div>
              </div>
            </div>
            
            {/* Lista de tamanhos */}
            {formData.tamanhos.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-background-50">
                    <tr>
                      <th className="px-4 py-2 text-left">Tamanho</th>
                      <th className="px-4 py-2 text-left">Tipo</th>
                      <th className="px-4 py-2 text-left">Estoque</th>
                      <th className="px-4 py-2 text-left">Ordem</th>
                      <th className="px-4 py-2 text-left">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {formData.tamanhos.map((size, index) => (
                      <tr key={index} className="border-t hover:bg-background-50">
                        <td className="px-4 py-3">
                          <span className="font-medium">{size.nome}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-1 bg-background-100 rounded text-sm capitalize">
                            {size.tipo}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-medium">{size.estoque}</span> unidades
                        </td>
                        <td className="px-4 py-3">
                          {size.ordem}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => handleRemoveSize(index)}
                            className="p-1 text-red-600 hover:bg-red-50 rounded"
                          >
                            <Trash2 size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Ruler size={48} className="mx-auto mb-4" />
                <p>Nenhum tamanho cadastrado</p>
                <p className="text-sm mt-2">Adicione pelo menos um tamanho para o produto</p>
              </div>
            )}
            
            <div className="mt-4 flex items-center text-sm text-gray-600">
              <AlertCircle size={16} className="mr-2" />
              <span>Estoque total: {formData.tamanhos.reduce((sum, size) => sum + size.estoque, 0)} unidades</span>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Cores */}
          <div className="bg-background rounded-xl shadow border p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Palette size={20} />
              Cores
            </h2>
            
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={newColor}
                onChange={(e) => setNewColor(e.target.value)}
                placeholder="Adicionar cor (ex: Vermelho)"
                className="flex-1 px-3 py-2 border rounded-lg"
                onKeyPress={(e) => e.key === 'Enter' && handleAddColor()}
              />
              <button
                onClick={handleAddColor}
                className="px-4 py-2 bg-green-600 text- rounded-lg hover:bg-green-700"
              >
                <Plus size={20} />
              </button>
            </div>
            
            {formData.cores.length > 0 && (
              <div className="space-y-2">
                {formData.cores.map((color, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-2 bg-background-50 rounded"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-background-300"></div>
                      <span>{color}</span>
                    </div>
                    <button
                      onClick={() => handleRemoveColor(color)}
                      className="p-1 text-red-600 hover:bg-red-50 rounded"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Mídias */}
          <div className="bg-background rounded-xl shadow border p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <ImageIcon size={20} />
              Imagens/Vídeos
            </h2>
            
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={newMedia}
                onChange={(e) => setNewMedia(e.target.value)}
                placeholder="URL da imagem ou vídeo"
                className="flex-1 px-3 py-2 border rounded-lg"
                onKeyPress={(e) => e.key === 'Enter' && handleAddMedia()}
              />
              <button
                onClick={handleAddMedia}
                className="px-4 py-2 bg-blue-600 text- rounded-lg hover:bg-blue-700"
              >
                <Plus size={20} />
              </button>
            </div>
            
            {formData.midias.length > 0 && (
              <div className="space-y-3">
                {formData.midias.map((media, index) => (
                  <div key={index} className="border rounded-lg p-3">
                    <div className="flex justify-between mb-2">
                      <span className="text-sm font-medium capitalize">{media.tipo}</span>
                      <button
                        onClick={() => handleRemoveMedia(index)}
                        className="p-1 text-red-600 hover:bg-red-50 rounded"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div className="text-sm text-gray-600 truncate">
                      {media.url}
                    </div>
                    {media.tipo === 'imagem' && (
                      <img
                        src={media.url}
                        alt={`Preview ${index + 1}`}
                        className="mt-2 h-20 w-full object-cover rounded"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://via.placeholder.com/300x200?text=Imagem+não+encontrada';
                        }}
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
            
            <div className="mt-4 text-sm text-gray-600">
              <p>Dicas:</p>
              <ul className="list-disc pl-5 mt-1 space-y-1">
                <li>A primeira imagem será a principal</li>
                <li>Suporta URLs de imagens (JPG, PNG, WebP)</li>
                <li>Suporta URLs de vídeos (MP4, WebM)</li>
                <li>Use imagens com boa qualidade</li>
              </ul>
            </div>
          </div>

          {/* Preview */}
          <div className="bg-background rounded-xl shadow border p-6">
            <h2 className="text-lg font-semibold mb-4">Preview Rápido</h2>
            
            <div className="space-y-3">
              {formData.midias.length > 0 ? (
                <div className="aspect-square bg-background-100 rounded-lg overflow-hidden">
                  <img
                    src={formData.midias[0].url}
                    alt="Preview"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x400?text=Imagem+não+encontrada';
                    }}
                  />
                </div>
              ) : (
                <div className="aspect-square bg-background-100 rounded-lg flex items-center justify-center">
                  <Package size={48} className="text-gray-400" />
                </div>
              )}
              
              <div>
                <h3 className="font-semibold text-lg truncate">
                  {formData.nome || "Nome do Produto"}
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xl font-bold text-gray-900">
                    R$ {formData.preco ? parseFloat(formData.preco).toFixed(2) : "0,00"}
                  </span>
                  {formData.preco_original && (
                    <span className="text-sm text-gray-500 line-through">
                      R$ {parseFloat(formData.preco_original).toFixed(2)}
                    </span>
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Status:</span>
                <span className={`px-2 py-1 text-xs rounded-full ${
                  formData.status === 'ativo' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {formData.status === 'ativo' ? 'Ativo' : 'Inativo'}
                </span>
              </div>
              
              <div className="text-sm text-gray-600">
                <p>Cores: {formData.cores.length || 0}</p>
                <p>Tamanhos: {formData.tamanhos.length || 0}</p>
                <p>Estoque: {formData.tamanhos.reduce((sum, size) => sum + size.estoque, 0)} unidades</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}