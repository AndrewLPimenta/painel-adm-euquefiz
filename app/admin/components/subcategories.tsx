"use client";

import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DataTable } from "./data-table";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator 
} from "@/components/ui/dropdown-menu";
import { 
  Plus, 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  X, 
  Filter,
  RefreshCw,
  CheckCircle,
  XCircle,
  ChevronDown,
  FolderTree
} from "lucide-react";
import { subcategoriesAPI, type Subcategory } from "@/lib/api-subcategories";
import { categoriesAPI } from "@/lib/api-products";
import { Loading } from "./loading";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

type Category = {
  id: string;
  nome: string;
  slug: string;
  ativa?: boolean;
};

export function Subcategories() {
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [showInactive, setShowInactive] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingSubcategory, setEditingSubcategory] = useState<Subcategory | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loadingCategories, setLoadingCategories] = useState(true);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    // Removida a condição - sempre carrega quando categories muda
    if (categories.length > 0 || selectedCategory !== "all" || showInactive !== false) {
      fetchSubcategories();
    }
  }, [categories, selectedCategory, showInactive]); 

  const fetchCategories = async () => {
    try {
      setLoadingCategories(true);
      const response = await categoriesAPI.getAll();
      
      const fetchedCategories = 
        Array.isArray(response) ? response :
        Array.isArray(response?.data) ? response.data :
        [];
      
      setCategories(fetchedCategories);
    } catch (err) {
      console.error("Erro ao buscar categorias:", err);
    } finally {
      setLoadingCategories(false);
    }
  };

  const fetchSubcategories = async () => {
    try {
      setLoading(true);
      
      const params: any = {};
      if (selectedCategory !== "all") {
        params.categoria_id = selectedCategory;
      }
      if (!showInactive) {
        params.ativa = true;
      }
      
      const response = await subcategoriesAPI.getAll(params);
      
      const fetchedSubcategories = 
        Array.isArray(response) ? response :
        Array.isArray(response?.data) ? response.data :
        [];
      
      setSubcategories(fetchedSubcategories);
    } catch (err) {
      console.error("Erro ao buscar subcategorias:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (data: any) => {
    try {
      if (editingSubcategory?.id) {
        const updated = await subcategoriesAPI.update(editingSubcategory.id, data);
        setSubcategories(subcategories.map(s => (s.id === editingSubcategory.id ? updated : s)));
      } else {
        const newSubcategory = await subcategoriesAPI.create(data);
        setSubcategories([...subcategories, newSubcategory]);
      }
      setIsModalOpen(false);
      setEditingSubcategory(null);
      fetchSubcategories(); // Recarrega para garantir dados atualizados
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Erro ao salvar subcategoria");
    }
  };

 const filteredSubcategories = useMemo(() => {
    let result = [...subcategories];
    
    if (selectedCategory !== "all") {
      result = result.filter(s => s.categoria_id === selectedCategory);
    }
    
    if (!showInactive) {
      result = result.filter(s => s.ativa);
    }
    
    return result;
  }, [subcategories, selectedCategory, showInactive]);

  const handleDelete = async (id: string) => {
    if (!confirm("Deseja realmente deletar esta subcategoria? Esta ação não pode ser desfeita.")) return;
    try {
      await subcategoriesAPI.delete(id);
      setSubcategories(subcategories.filter(s => s.id !== id));
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Erro ao deletar subcategoria");
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    try {
      const updated = await subcategoriesAPI.update(id, { ativa: !currentStatus });
      setSubcategories(subcategories.map(s => (s.id === id ? updated : s)));
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Erro ao alterar status da subcategoria");
    }
  };

  const getCategoryName = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    return category?.nome || "Categoria não encontrada";
  };

  if (loadingCategories) return <Loading message="Carregando categorias..." />;

  const columns = [
    { 
      key: "nome", 
      label: "Nome", 
      render: (v: string, row: Subcategory) => (
        <div className="flex items-center gap-2">
          <span className="font-medium">{v}</span>
          {!row.ativa && (
            <Badge variant="outline" className="text-xs">Inativa</Badge>
          )}
        </div>
      ) 
    },
    { 
      key: "slug", 
      label: "Slug", 
      render: (v: string) => (
        <code className="text-xs bg-muted px-2 py-1 rounded">{v}</code>
      ) 
    },
    { 
      key: "categoria_id", 
      label: "Categoria", 
      render: (_: any, row: Subcategory) => getCategoryName(row.categoria_id) 
    },
    { 
      key: "ordem", 
      label: "Ordem", 
      render: (v: number) => (
        <Badge variant="secondary" className="font-mono">{v}</Badge>
      ) 
    },
    {
      key: "ativa",
      label: "Status",
      render: (v: boolean) => (
        <div className="flex items-center gap-2">
          {v ? (
            <>
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span className="text-green-600">Ativa</span>
            </>
          ) : (
            <>
              <XCircle className="h-4 w-4 text-red-500" />
              <span className="text-red-600">Inativa</span>
            </>
          )}
        </div>
      ),
    },
    {
      key: "actions",
      label: "",
      render: (_: any, row: Subcategory) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => { 
              setEditingSubcategory(row); 
              setIsModalOpen(true); 
            }}>
              <Edit className="mr-2 h-4 w-4" />Editar
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleToggleStatus(row.id, row.ativa)}>
              {row.ativa ? (
                <>
                  <XCircle className="mr-2 h-4 w-4" />Desativar
                </>
              ) : (
                <>
                  <CheckCircle className="mr-2 h-4 w-4" />Ativar
                </>
              )}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              onClick={() => row.id && handleDelete(row.id)} 
              className="text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" />Excluir
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

 

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Subcategorias</h1>
          <p className="text-muted-foreground mt-1">
            Gerencie as subcategorias dos seus produtos
          </p>
        </div>
        <Button onClick={() => { 
          setEditingSubcategory(null); 
          setIsModalOpen(true); 
        }}>
          <Plus className="mr-2 h-4 w-4" />Nova Subcategoria
        </Button>
      </div>

      {/* Filtros */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="category-filter">Filtrar por Categoria</Label>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger>
                <SelectValue placeholder="Todas as categorias" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as categorias</SelectItem>
                {categories.map(category => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="status-filter">Status</Label>
            <Select 
              value={showInactive ? "all" : "active"} 
              onValueChange={(value) => setShowInactive(value === "all")}
            >
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Apenas ativas</SelectItem>
                <SelectItem value="all">Todas</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex items-end">
            <Button 
              variant="outline" 
              onClick={fetchSubcategories}
              className="gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Atualizar
            </Button>
          </div>
        </div>
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-card rounded-lg p-4 border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Subcategorias</p>
              <p className="text-2xl font-bold">{subcategories.length}</p>
            </div>
            <FolderTree className="h-8 w-8 text-primary opacity-50" />
          </div>
        </div>
        
        <div className="bg-card rounded-lg p-4 border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Ativas</p>
              <p className="text-2xl font-bold text-green-600">
                {subcategories.filter(s => s.ativa).length}
              </p>
            </div>
            <CheckCircle className="h-8 w-8 text-green-500 opacity-50" />
          </div>
        </div>
        
        <div className="bg-card rounded-lg p-4 border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Inativas</p>
              <p className="text-2xl font-bold text-red-600">
                {subcategories.filter(s => !s.ativa).length}
              </p>
            </div>
            <XCircle className="h-8 w-8 text-red-500 opacity-50" />
          </div>
        </div>
      </div>

      {loading ? (
        <Loading message="Carregando subcategorias..." />
      ) : (
        <>
          <DataTable 
            columns={columns} 
            data={filteredSubcategories}
          />
          
        </>
      )}

      {isModalOpen && (
        <SubcategoryModal
          isOpen={isModalOpen}
          subcategory={editingSubcategory}
          categories={categories}
          onClose={() => { 
            setIsModalOpen(false); 
            setEditingSubcategory(null); 
          }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}

function SubcategoryModal({ 
  isOpen, 
  subcategory, 
  categories, 
  onClose, 
  onSave 
}: { 
  isOpen: boolean; 
  subcategory: Subcategory | null; 
  categories: Category[]; 
  onClose: () => void; 
  onSave: (data: any) => void; 
}) {
  const [formData, setFormData] = useState({
    categoria_id: subcategory?.categoria_id || "",
    nome: subcategory?.nome || "",
    slug: subcategory?.slug || "",
    descricao: subcategory?.descricao || "",
    ordem: subcategory?.ordem || 0,
  });

  const [slugError, setSlugError] = useState("");

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  const handleNameChange = (name: string) => {
    setFormData(prev => ({
      ...prev,
      nome: name,
      slug: prev.slug === generateSlug(prev.nome) || !prev.slug 
        ? generateSlug(name) 
        : prev.slug
    }));
  };

  const validateForm = () => {
    if (!formData.categoria_id) {
      alert("Selecione uma categoria");
      return false;
    }
    if (!formData.nome.trim()) {
      alert("O nome é obrigatório");
      return false;
    }
    if (!formData.slug.trim()) {
      alert("O slug é obrigatório");
      return false;
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(formData.slug)) {
      setSlugError("Slug inválido. Use apenas letras minúsculas, números e hífens");
      return false;
    }
    setSlugError("");
    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSave(formData);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
      <div className="bg-background rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b">
          <div>
            <h2 className="text-xl font-semibold">
              {subcategory ? "Editar Subcategoria" : "Nova Subcategoria"}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              {subcategory ? "Atualize os dados da subcategoria" : "Preencha os dados para criar uma nova subcategoria"}
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="categoria_id">Categoria *</Label>
            <Select 
              value={formData.categoria_id} 
              onValueChange={(value) => setFormData({ ...formData, categoria_id: value })}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione uma categoria" />
              </SelectTrigger>
              <SelectContent>
                {categories.map(category => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="nome">Nome da Subcategoria *</Label>
            <Input 
              id="nome"
              value={formData.nome}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="Ex: Camisetas, Calçados, Acessórios"
              required
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label htmlFor="slug">Slug *</Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setFormData({ ...formData, slug: generateSlug(formData.nome) })}
                className="text-xs h-7"
              >
                Gerar do nome
              </Button>
            </div>
            <Input 
              id="slug"
              value={formData.slug}
              onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
              placeholder="ex: camisetas-masculinas"
              required
              className={slugError ? "border-red-500" : ""}
            />
            {slugError && (
              <p className="text-sm text-red-500">{slugError}</p>
            )}
            <p className="text-xs text-muted-foreground">
              URL amigável para a subcategoria. Use apenas letras minúsculas, números e hífens.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="ordem">Ordem de Exibição</Label>
            <Input 
              id="ordem"
              type="number"
              min="0"
              value={formData.ordem}
              onChange={(e) => setFormData({ ...formData, ordem: parseInt(e.target.value) || 0 })}
              placeholder="0"
            />
            <p className="text-xs text-muted-foreground">
              Define a ordem em que a subcategoria será exibida (menor = primeiro)
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="descricao">Descrição</Label>
            <Textarea 
              id="descricao"
              value={formData.descricao}
              onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
              placeholder="Descrição opcional da subcategoria..."
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit">
              {subcategory ? "Atualizar" : "Criar"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}