"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DataTable } from "./data-table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Plus, MoreHorizontal, Edit, Trash2, X } from "lucide-react";
import { categoriesAPI } from "@/lib/api-products";
import { Loading } from "./loading";

type Category = {
  id?: string;
  nome?: string;
  slug?: string;
  ativa?: boolean;
};

export function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
  }, []);

const fetchCategories = async () => {
  try {
    setLoading(true)
    const response = await categoriesAPI.getAll()

    // 👇 CORREÇÃO
    const categories =
      Array.isArray(response) ? response :
      Array.isArray(response?.data) ? response.data :
      []

    setCategories(categories)
  } catch (err) {
    console.error("Erro ao buscar categorias:", err)
  } finally {
    setLoading(false)
  }
}


  const handleSave = async (data: any) => {
    try {
      if (editingCategory?.id) {
        const updated = await categoriesAPI.update(editingCategory.id, data);
        setCategories(categories.map(c => (c.id === editingCategory.id ? updated : c)));
      } else {
        const newCategory = await categoriesAPI.create(data);
        setCategories([...categories, newCategory]);
      }
      setIsModalOpen(false);
      setEditingCategory(null);
    } catch (err) {
      console.error(err);
      alert("Erro ao salvar categoria");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Deseja realmente deletar esta categoria?")) return;
    try {
      await categoriesAPI.delete(id);
      setCategories(categories.filter(c => c.id !== id));
    } catch (err) {
      console.error(err);
      alert("Erro ao deletar categoria");
    }
  };

  if (loading) return <Loading message="Carregando categorias..." />;

  const columns = [
    { key: "nome", label: "Nome", render: (v: string) => v || "-" },
    { key: "slug", label: "Slug", render: (v: string) => v || "-" },
    {
      key: "actions",
      label: "",
      render: (_: any, row: Category) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => { setEditingCategory(row); setIsModalOpen(true); }}>
              <Edit className="mr-2 h-4 w-4" />Editar
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => row.id && handleDelete(row.id)} className="text-destructive">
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
        <h1 className="text-3xl font-bold">Categorias</h1>
        <Button onClick={() => { setEditingCategory(null); setIsModalOpen(true); }}>
          <Plus className="mr-2 h-4 w-4" />Nova Categoria
        </Button>
      </div>

      <DataTable columns={columns} data={categories} />

      {isModalOpen && (
        <CategoryModal
          isOpen={isModalOpen}
          category={editingCategory}
          onClose={() => { setIsModalOpen(false); setEditingCategory(null); }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}

// Modal de categoria
function CategoryModal({ isOpen, category, onClose, onSave }: any) {
  const [formData, setFormData] = useState({ nome: category?.nome || "", slug: category?.slug || "" });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/50">
      <div className="bg-background rounded-lg shadow-lg w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">{category ? "Editar Categoria" : "Nova Categoria"}</h2>
          <Button variant="ghost" size="icon" onClick={onClose}><X className="h-4 w-4" /></Button>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); onSave(formData); }}>
          <Label>Nome *</Label>
          <Input value={formData.nome} onChange={e => setFormData({ ...formData, nome: e.target.value })} required />

          <Label>Slug *</Label>
          <Input value={formData.slug} onChange={e => setFormData({ ...formData, slug: e.target.value })} required />

          <div className="flex justify-end gap-2 mt-4">
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit">{category ? "Atualizar" : "Criar"}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
