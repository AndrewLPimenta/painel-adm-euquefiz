"use client"

import { useEffect, useState } from "react"
import { colorsAPI, type Color } from "@/lib/api-colors"
import { productsAPI } from "@/lib/api--products"
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { toast } from "sonner"
import { Plus, Palette, Edit, Loader2, Link, Unlink } from "lucide-react"
import {
  Dialog, DialogContent, DialogFooter,
  DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"

interface ColorManagerProps {
  productId: string
  productName: string
}

export function ColorManager({ productId, productName }: ColorManagerProps) {
  // ===== STATES =====
  const [productColors, setProductColors] = useState<Partial<Color>[]>([])
  const [allColors, setAllColors] = useState<Color[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showLinkDialog, setShowLinkDialog] = useState(false)
  const [editingColor, setEditingColor] = useState<Partial<Color> | null>(null)

  const [newColor, setNewColor] = useState({
    nome: "",
    hex_code: "#000000",
    disponivel: true,
  })

  // ===== EFFECT =====
  useEffect(() => {
    loadColors()
  }, [productId])

  // ===== FUNÇÕES =====
  const loadColors = async () => {
    try {
      setLoading(true)
      const [linked, all] = await Promise.all([
        productsAPI.getById(productId),
        colorsAPI.getAll(),
      ])
      setProductColors(Array.isArray(linked.produto_cores) ? linked.produto_cores : [])
      setAllColors(Array.isArray(all) ? all : [])
    } catch {
      toast.error("Erro ao carregar cores")
    } finally {
      setLoading(false)
    }
  }

  const handleCreateColor = async () => {
    if (!newColor.nome.trim()) return toast.error("Nome da cor é obrigatório")
    try {
      setSaving(true)
      const cor = await colorsAPI.createColor(newColor)
      await colorsAPI.linkToProduct(productId, cor.nome)
      toast.success("Cor criada e vinculada!")
      setShowCreateDialog(false)
      setNewColor({ nome: "", hex_code: "#000000", disponivel: true })
      loadColors()
    } catch {
      toast.error("Erro ao criar/vincular cor")
    } finally {
      setSaving(false)
    }
  }

  const handleLinkColor = async (color: Color) => {
    try {
      setSaving(true)
      await colorsAPI.linkToProduct(productId, color.nome)
      toast.success("Cor vinculada!")
      setShowLinkDialog(false)
      loadColors()
    } catch {
      toast.error("Erro ao vincular cor")
    } finally {
      setSaving(false)
    }
  }

  const handleUnlinkColor = async (color: Partial<Color>) => {
    if (!color.nome) return
    try {
      setSaving(true)
      await colorsAPI.unlinkFromProduct(productId, color.nome)
      toast.success("Cor desvinculada")
      loadColors()
    } catch {
      toast.error("Erro ao desvincular cor")
    } finally {
      setSaving(false)
    }
  }

  const handleUpdateColor = async () => {
    if (!editingColor?.id || !editingColor.nome || !editingColor.hex_code) return
    try {
      setSaving(true)
      await colorsAPI.update(editingColor.id, editingColor)
      toast.success("Cor atualizada!")
      setEditingColor(null)
      loadColors()
    } catch {
      toast.error("Erro ao atualizar cor")
    } finally {
      setSaving(false)
    }
  }

  const availableToLink = allColors.filter(
    c => !productColors.some(pc => pc.nome === c.nome)
  )

  // ===== RENDER LOADING =====
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent className="space-y-4">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </CardContent>
      </Card>
    )
  }

  // ===== RENDER PRINCIPAL =====
  return (
    <Card>
      <CardHeader className="flex justify-between flex-row">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5" />
            Cores do Produto
          </CardTitle>
          <CardDescription>{productName}</CardDescription>
        </div>

        <div className="flex gap-2">
          {/* Vincular cor existente */}
          <Dialog open={showLinkDialog} onOpenChange={setShowLinkDialog}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" disabled={!availableToLink.length}>
                <Link className="h-4 w-4 mr-1" /> Vincular
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Vincular Cor</DialogTitle>
              </DialogHeader>
              <div className="space-y-2">
                {availableToLink.map(c => (
                  <Button key={c.id} variant="ghost" onClick={() => handleLinkColor(c)}>
                    {c.nome} ({c.hex_code})
                  </Button>
                ))}
              </div>
            </DialogContent>
          </Dialog>

          {/* Criar cor nova */}
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-1" /> Nova Cor
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Criar Cor</DialogTitle>
              </DialogHeader>

              <div className="space-y-3">
                <Input
                  placeholder="Nome"
                  value={newColor.nome}
                  onChange={e => setNewColor({ ...newColor, nome: e.target.value })}
                />
                <Input
                  type="color"
                  value={newColor.hex_code}
                  onChange={e => setNewColor({ ...newColor, hex_code: e.target.value })}
                />
                <Switch
                  checked={newColor.disponivel}
                  onCheckedChange={v => setNewColor({ ...newColor, disponivel: v })}
                />
              </div>

              <DialogFooter>
                <Button onClick={handleCreateColor} disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                  Criar
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {productColors.map(color => (
          <div key={color.id} className="flex justify-between items-center border p-3 rounded">
            <span className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full" style={{ backgroundColor: color.hex_code }}></div>
              {color.nome} ({color.hex_code})
            </span>

            <div className="flex gap-2">
              <Button size="icon" variant="ghost" onClick={() => setEditingColor(color)}>
                <Edit className="h-4 w-4" />
              </Button>
              <Button size="icon" variant="ghost" onClick={() => handleUnlinkColor(color)}>
                <Unlink className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}

        {/* Dialog de edição */}
        <Dialog open={!!editingColor} onOpenChange={v => !v && setEditingColor(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Editar Cor</DialogTitle>
            </DialogHeader>
            <Input
              placeholder="Nome"
              value={editingColor?.nome || ""}
              onChange={e => setEditingColor(prev => prev ? { ...prev, nome: e.target.value } : null)}
            />
            <Input
              type="color"
              value={editingColor?.hex_code || "#000000"}
              onChange={e => setEditingColor(prev => prev ? { ...prev, hex_code: e.target.value } : null)}
            />
            <Switch
              checked={editingColor?.disponivel || false}
              onCheckedChange={v => setEditingColor(prev => prev ? { ...prev, disponivel: v } : null)}
            />
            <DialogFooter>
              <Button onClick={handleUpdateColor} disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                Salvar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}
