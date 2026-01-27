"use client"

import React from "react"

import { useState } from "react"
import { productsAPI } from "@/lib/api--products"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { toast } from "sonner"
import { Loader2, Save, X } from "lucide-react"

interface ProductFormProps {
  onSuccess: () => void
  onCancel: () => void
  initialData?: {
    id?: string
    nome?: string
    descricao?: string
    descricao_detalhada?: string
    preco?: number
    preco_original?: number
    categoria_id?: string
    subcategoria_id?: string
    estoque?: number
    ativo?: boolean
  }
}

export function ProductForm({ onSuccess, onCancel, initialData }: ProductFormProps) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    nome: initialData?.nome || "",
    descricao: initialData?.descricao || "",
    descricao_detalhada: initialData?.descricao_detalhada || "",
    preco: initialData?.preco?.toString() || "",
    preco_original: initialData?.preco_original?.toString() || "",
    categoria_id: initialData?.categoria_id || "",
    subcategoria_id: initialData?.subcategoria_id || "",
    estoque: initialData?.estoque?.toString() || "0",
    ativo: initialData?.ativo ?? true,
  })

  const isEditing = !!initialData?.id

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.nome.trim()) {
      toast.error("Nome do produto é obrigatório")
      return
    }

    if (!formData.preco || parseFloat(formData.preco) <= 0) {
      toast.error("Preço deve ser maior que zero")
      return
    }

    try {
      setLoading(true)

      const data = {
        nome: formData.nome.trim(),
        descricao: formData.descricao.trim() || undefined,
        descricao_detalhada: formData.descricao_detalhada.trim() || undefined,
        preco: parseFloat(formData.preco),
        preco_original: formData.preco_original ? parseFloat(formData.preco_original) : undefined,
        categoria_id: formData.categoria_id || undefined,
        subcategoria_id: formData.subcategoria_id || undefined,
        estoque: parseInt(formData.estoque) || 0,
        ativo: formData.ativo,
      }

      if (isEditing && initialData.id) {
        await productsAPI.update(initialData.id, data)
        toast.success("Produto atualizado com sucesso!")
      } else {
        await productsAPI.create(data)
        toast.success("Produto criado com sucesso!")
      }
      
      onSuccess()
    } catch (error) {
      console.log("[v0] Error saving product:", error)
      toast.error(isEditing ? "Erro ao atualizar produto" : "Erro ao criar produto")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isEditing ? "Editar Produto" : "Criar Novo Produto"}</CardTitle>
        <CardDescription>
          {isEditing 
            ? "Atualize as informações do produto"
            : "Preencha as informações básicas do produto. Você poderá adicionar cores, avaliações e gerenciar estoque depois."
          }
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="nome">Nome do Produto *</Label>
              <Input
                id="nome"
                placeholder="Ex: Camiseta Básica"
                value={formData.nome}
                onChange={(e) => setFormData(prev => ({ ...prev, nome: e.target.value }))}
                required
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="descricao">Descrição Curta</Label>
              <Textarea
                id="descricao"
                placeholder="Uma breve descrição do produto..."
                value={formData.descricao}
                onChange={(e) => setFormData(prev => ({ ...prev, descricao: e.target.value }))}
                rows={2}
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="descricao_detalhada">Descrição Detalhada</Label>
              <Textarea
                id="descricao_detalhada"
                placeholder="Descrição completa com detalhes do produto..."
                value={formData.descricao_detalhada}
                onChange={(e) => setFormData(prev => ({ ...prev, descricao_detalhada: e.target.value }))}
                rows={4}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="preco">Preço *</Label>
              <Input
                id="preco"
                type="number"
                step="0.01"
                min="0"
                placeholder="0,00"
                value={formData.preco}
                onChange={(e) => setFormData(prev => ({ ...prev, preco: e.target.value }))}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="preco_original">Preço Original (se em promoção)</Label>
              <Input
                id="preco_original"
                type="number"
                step="0.01"
                min="0"
                placeholder="0,00"
                value={formData.preco_original}
                onChange={(e) => setFormData(prev => ({ ...prev, preco_original: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="categoria_id">ID da Categoria</Label>
              <Input
                id="categoria_id"
                placeholder="UUID da categoria"
                value={formData.categoria_id}
                onChange={(e) => setFormData(prev => ({ ...prev, categoria_id: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="subcategoria_id">ID da Subcategoria</Label>
              <Input
                id="subcategoria_id"
                placeholder="UUID da subcategoria"
                value={formData.subcategoria_id}
                onChange={(e) => setFormData(prev => ({ ...prev, subcategoria_id: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="estoque">Estoque Inicial</Label>
              <Input
                id="estoque"
                type="number"
                min="0"
                placeholder="0"
                value={formData.estoque}
                onChange={(e) => setFormData(prev => ({ ...prev, estoque: e.target.value }))}
              />
            </div>

            <div className="space-y-2 flex items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <Label htmlFor="ativo">Produto Ativo</Label>
                <p className="text-xs text-muted-foreground">
                  Produtos inativos não aparecem na loja
                </p>
              </div>
              <Switch
                id="ativo"
                checked={formData.ativo}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, ativo: checked }))}
              />
            </div>
          </div>

          <div className="flex gap-3 justify-end pt-4 border-t">
            <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>
              <X className="mr-2 h-4 w-4" />
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              {isEditing ? "Salvar Alterações" : "Criar Produto"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
