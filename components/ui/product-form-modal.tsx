"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Plus, X, Link, Image as ImageIcon, Video, Star } from "lucide-react";

interface ProductFormModalProps {
  isOpen: boolean;
  product: any; // Produto selecionado para edição
  categories: any[];
  subcategories: any[];
  onClose: () => void;
  onSave: (data: any) => void;
  saving?: boolean;
}

export function ProductFormModal({ 
  isOpen, 
  product, 
  categories = [], 
  subcategories = [], 
  onClose, 
  onSave,
  saving = false 
}: ProductFormModalProps) {
  const [formData, setFormData] = useState<any>({
    nome: "",
    descricao: "",
    descricao_detalhada: "",
    preco: "",
    preco_original: "",
    categoria_id: "",
    subcategoria_id: "",
    status: "ativo",
    cores: [""],
    midias: [],
    estoque: 0,
  });

  const isLoading = saving;

  // ✅ CORREÇÃO: useEffect para preencher dados quando product ou modal muda
  useEffect(() => {
    console.log("🔄 ProductFormModal: isOpen =", isOpen, "product =", product);
    
    if (isOpen) {
      if (product) {
        // Edição - preenche com dados do produto
        console.log("📝 Preenchendo dados do produto para edição:", product);
        
        setFormData({
          nome: product.nome || "",
          descricao: product.descricao || "",
          descricao_detalhada: product.descricao_detalhada || "",
          preco: product.preco?.toString() || "",
          preco_original: product.preco_original?.toString() || "",
          categoria_id: product.categoria_id || "",
          subcategoria_id: product.subcategoria_id || "",
          status: product.status || "ativo",
          estoque: product.estoque || 0,
          // Transforma as cores do formato {id, nome} para apenas [nomes]
          cores: product.produto_cores?.length > 0 
            ? product.produto_cores.map((c: any) => c.nome) 
            : [""],
          // Transforma as mídias do formato {id, url, tipo} para [{url, tipo}]
          midias: product.produto_midias?.length > 0 
            ? product.produto_midias.map((m: any) => ({
                url: m.url || "",
                tipo: m.tipo || "imagem"
              }))
            : [],
        });
        
        console.log("✅ Dados do form preenchidos:", {
          nome: product.nome,
          cores: product.produto_cores?.map((c: any) => c.nome),
          midias: product.produto_midias?.map((m: any) => ({url: m.url, tipo: m.tipo}))
        });
      } else {
        // Novo produto - reseta para valores padrão
        console.log("🆕 Resetando para novo produto");
        setFormData({
          nome: "",
          descricao: "",
          descricao_detalhada: "",
          preco: "",
          preco_original: "",
          categoria_id: "",
          subcategoria_id: "",
          status: "ativo",
          cores: [""],
          midias: [],
          estoque: 0,
        });
      }
    }
  }, [isOpen, product]); // ✅ Executa quando isOpen ou product muda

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

  // Filtrar subcategorias baseadas na categoria selecionada
  const filteredSubcategories = subcategories.filter(
    (sub: any) => sub.categoria_id === formData.categoria_id
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log("💾 Submetendo formulário com dados:", formData);
    
    // Filtrar cores não vazias
    const filteredCores = formData.cores
      .map((cor: string) => cor.trim())
      .filter((cor: string) => cor.length > 0);
    
    // Preparar dados para salvar
    const dataToSave = {
      ...formData,
      preco: parseFloat(formData.preco) || 0,
      preco_original: formData.preco_original ? parseFloat(formData.preco_original) : null,
      estoque: parseInt(formData.estoque.toString()) || 0,
      subcategoria_id: formData.subcategoria_id || null,
      cores: filteredCores.length > 0 ? filteredCores : [],
      // Garantir que cada mídia tenha tipo
      midias: formData.midias.map((m: any) => ({
        url: m.url,
        tipo: m.tipo || "imagem"
      }))
    };
    
    console.log("📤 Dados prontos para salvar:", dataToSave);
    onSave(dataToSave);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-background rounded-lg shadow-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">
            {product ? "Editar Produto" : "Novo Produto"}
            {product && (
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                ID: {product.id?.substring(0, 8)}...
              </span>
            )}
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

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Debug info - pode remover depois */}
          <div className="hidden">
            <p>Produto recebido: {product ? "Sim" : "Não"}</p>
            <p>Nome no form: {formData.nome}</p>
            <p>Preço no form: {formData.preco}</p>
            <p>Cores no form: {formData.cores?.length}</p>
            <p>Mídias no form: {formData.midias?.length}</p>
          </div>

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
                <Label htmlFor="estoque">Estoque Total *</Label>
                <Input 
                  id="estoque"
                  type="number" 
                  min="0"
                  value={formData.estoque} 
                  onChange={(e) => setFormData({ ...formData, estoque: parseInt(e.target.value) || 0 })} 
                  required 
                  placeholder="100"
                  disabled={isLoading}
                />
              </div>

              <div>
                <Label htmlFor="categoria_id">Categoria *</Label>
                <select
                  id="categoria_id"
                  className="w-full px-3 py-2 border rounded-md bg-background"
                  value={formData.categoria_id}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    categoria_id: e.target.value,
                    subcategoria_id: "" // Reseta subcategoria ao mudar categoria
                  })}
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
                <Label htmlFor="subcategoria_id">Subcategoria</Label>
                <select
                  id="subcategoria_id"
                  className="w-full px-3 py-2 border rounded-md bg-background"
                  value={formData.subcategoria_id || ""}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    subcategoria_id: e.target.value || null 
                  })}
                  disabled={isLoading || !formData.categoria_id}
                >
                  <option value="">Selecione uma subcategoria (opcional)</option>
                  {filteredSubcategories.map((sub: any) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.nome}
                    </option>
                  ))}
                </select>
                {!formData.categoria_id && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Selecione uma categoria primeiro
                  </p>
                )}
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
                <p className="text-sm text-muted-foreground">
                  {product ? `${formData.cores.length} cor(es) configurada(s)` : "Adicione as cores disponíveis para este produto"}
                </p>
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
                <p className="text-sm text-muted-foreground">
                  {product ? `${formData.midias.length} mídia(s) configurada(s)` : "Adicione URLs de imagens e vídeos"}
                </p>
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
                            <span className="text-xs text-500 truncate w-full text-center mt-1">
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
      </div>
    </div>
  );
}