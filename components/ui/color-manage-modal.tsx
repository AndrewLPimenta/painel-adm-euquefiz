"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Palette, 
  Plus, 
  Trash2, 
  X, 
  Check, 
  Copy,
  EyeIcon,
  RefreshCw
} from "lucide-react";
import { Product, colorsAPI, normalizeProductColors } from '@/lib/api-products';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface Color {
  id: string;
  nome: string;
  codigo: string;
  created_at?: string;
  produto_id?: string;
}

interface ColorManagerModalProps {
  isOpen: boolean;
  product: Product;
  onClose: () => void;
  onSave: (colors: Color[]) => Promise<void>;
}

export function ColorManagerModal({ isOpen, product, onClose, onSave }: ColorManagerModalProps) {
  // CORRIJA ESTA LINHA - Normalize as cores do produto
  const [colors, setColors] = useState<Color[]>(
    product.produto_cores ? normalizeProductColors(product.produto_cores) : []
  );
  
  const [newColor, setNewColor] = useState<Color>({
    id: `temp-${Date.now()}`,
    nome: "",
    codigo: "#3b82f6",
    produto_id: product.id
  });
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showColorPicker, setShowColorPicker] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [availableColors, setAvailableColors] = useState<Color[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  // Carregar cores disponíveis
  useEffect(() => {
    if (isOpen) {
      fetchAvailableColors();
    }
  }, [isOpen]);

  const fetchAvailableColors = async () => {
    try {
      const data = await colorsAPI.getAll();
      // Garantir que todas as cores tenham código
      const normalizedColors = (data || []).map((color: any) => ({
        ...color,
        codigo: color.codigo || "#000000"
      }));
      setAvailableColors(normalizedColors);
    } catch (error) {
      console.error("Erro ao carregar cores:", error);
    }
  };

  const handleAddColor = () => {
    if (!newColor.nome.trim()) {
      toast.error("Digite um nome para a cor");
      return;
    }

    if (!newColor.codigo.trim() || !newColor.codigo.match(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/)) {
      toast.error("Digite um código de cor válido (ex: #FF0000)");
      return;
    }

    if (editingId) {
      // Editar cor existente
      setColors(colors.map(color => 
        color.id === editingId 
          ? { ...newColor, id: editingId, produto_id: product.id } 
          : color
      ));
      setEditingId(null);
    } else {
      // Adicionar nova cor
      setColors([...colors, { 
        ...newColor, 
        id: `temp-${Date.now()}`,
        produto_id: product.id 
      }]);
    }

    setNewColor({
      id: `temp-${Date.now()}`,
      nome: "",
      codigo: "#3b82f6",
      produto_id: product.id
    });
    setShowColorPicker(null);
  };

  const handleEditColor = (color: Color) => {
    setNewColor(color);
    setEditingId(color.id);
    setShowColorPicker(null);
  };

  const handleRemoveColor = (id: string) => {
    setColors(colors.filter(color => color.id !== id));
  };

  const handleAddFromAvailable = (color: Color) => {
    const isDuplicate = colors.some(c => 
      c.codigo.toLowerCase() === color.codigo.toLowerCase() || 
      c.nome.toLowerCase() === color.nome.toLowerCase()
    );
    
    if (!isDuplicate) {
      setColors([...colors, { 
        ...color, 
        id: `temp-${Date.now()}-${color.id}`,
        produto_id: product.id 
      }]);
      toast.success(`Cor "${color.nome}" adicionada!`);
    } else {
      toast.warning("Esta cor já foi adicionada");
    }
  };

  const handleSubmit = async () => {
    if (colors.length === 0) {
      toast.error("Adicione pelo menos uma cor");
      return;
    }

    setLoading(true);
    try {
      // Verificar se todas as cores têm código válido
      const validColors = colors.map(color => ({
        ...color,
        codigo: color.codigo.startsWith('#') ? color.codigo : `#${color.codigo}`
      }));

      await onSave(validColors);
      toast.success("Cores salvas com sucesso!");
      onClose();
    } catch (error) {
      console.error(error);
      toast.error("Erro ao salvar cores");
    } finally {
      setLoading(false);
    }
  };

  // Função para criar um seletor de cores simples
  const SimpleColorPicker = ({ color, onChange }: { color: string; onChange: (color: string) => void }) => {
    const predefinedColors = [
      "#3b82f6", "#ef4444", "#10b981", "#f59e0b", "#8b5cf6",
      "#06b6d4", "#ec4899", "#84cc16", "#f97316", "#6366f1",
      "#14b8a6", "#eab308", "#a855f7", "#f43f5e", "#22c55e"
    ];

    return (
      <div className="space-y-3">
        <div className="grid grid-cols-5 gap-2">
          {predefinedColors.map((preColor, index) => (
            <button
              key={index}
              type="button"
              className={`w-8 h-8 rounded border-2 ${
                color === preColor ? 'border-primary' : 'border-muted'
              } hover:border-primary transition-colors`}
              style={{ backgroundColor: preColor }}
              onClick={() => onChange(preColor)}
              title={preColor}
            />
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div 
            className="w-6 h-6 rounded border"
            style={{ backgroundColor: color }}
          />
          <Input
            value={color}
            onChange={(e) => {
              const value = e.target.value;
              if (value.match(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/)) {
                onChange(value);
              }
            }}
            placeholder="#000000"
            className="font-mono flex-1"
          />
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => navigator.clipboard.writeText(color)}
          >
            <Copy className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  };

  const formatColorCode = (code: string) => {
    if (!code) return "#000000";
    return code.startsWith('#') ? code.toUpperCase() : `#${code.toUpperCase()}`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5" /> Gerenciar Cores do Produto
          </DialogTitle>
          <p className="text-sm text-muted-foreground">
            {product.nome} - Adicione ou remova cores disponíveis
          </p>
        </DialogHeader>
        
        <div className="flex-1 overflow-y-auto space-y-6 p-1">
          {/* Formulário de adição/edição */}
          <div className="space-y-4 p-4 border rounded-lg">
            <div className="flex items-center justify-between">
              <h3 className="font-medium">
                {editingId ? "Editar Cor" : "Adicionar Nova Cor"}
              </h3>
              {editingId && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setEditingId(null);
                    setNewColor({
                      id: `temp-${Date.now()}`,
                      nome: "",
                      codigo: "#3b82f6",
                      produto_id: product.id
                    });
                  }}
                >
                  <X className="h-4 w-4 mr-1" /> Cancelar Edição
                </Button>
              )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="color-name">Nome da Cor *</Label>
                <Input
                  id="color-name"
                  value={newColor.nome}
                  onChange={(e) => setNewColor({ ...newColor, nome: e.target.value })}
                  placeholder="Ex: Vermelho, Azul Marinho..."
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="color-code">Código da Cor *</Label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Input
                      id="color-code"
                      value={newColor.codigo}
                      onChange={(e) => setNewColor({ ...newColor, codigo: e.target.value })}
                      placeholder="#000000"
                      className="pl-10 font-mono"
                    />
                    <div 
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 rounded border"
                      style={{ backgroundColor: formatColorCode(newColor.codigo) }}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => setShowColorPicker(showColorPicker ? null : 'new')}
                    title="Selecionar cor"
                  >
                    <EyeIcon className="h-4 w-4" />
                  </Button>
                </div>
                
                {showColorPicker === 'new' && (
                  <div className="mt-2 p-3 border rounded-lg bg-card">
                    <SimpleColorPicker 
                      color={newColor.codigo} 
                      onChange={(color) => setNewColor({ ...newColor, codigo: color })} 
                    />
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2">
                <div 
                  className="w-8 h-8 rounded border"
                  style={{ backgroundColor: formatColorCode(newColor.codigo) }}
                />
                <div>
                  <div className="text-sm font-medium">
                    {newColor.nome || "Nova Cor"}
                  </div>
                  <code className="text-xs text-muted-foreground">
                    {formatColorCode(newColor.codigo)}
                  </code>
                </div>
              </div>
              
              <Button 
                onClick={handleAddColor}
                disabled={!newColor.nome.trim() || !newColor.codigo.trim()}
              >
                <Plus className="h-4 w-4 mr-2" />
                {editingId ? "Atualizar" : "Adicionar"}
              </Button>
            </div>
          </div>

          {/* Cores adicionadas */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-medium">
                Cores do Produto ({colors.length})
              </h3>
              {colors.length > 0 && (
                <Badge variant="secondary">
                  {colors.length} {colors.length === 1 ? 'cor' : 'cores'}
                </Badge>
              )}
            </div>
            
            {colors.length === 0 ? (
              <div className="text-center py-8 border-2 border-dashed rounded-lg">
                <Palette className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Nenhuma cor adicionada ainda</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {colors.map((color) => (
                  <div 
                    key={color.id} 
                    className="group border rounded-lg overflow-hidden hover:shadow-md transition-all"
                  >
                    <div 
                      className="h-16 w-full relative"
                      style={{ backgroundColor: formatColorCode(color.codigo) }}
                    >
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                    </div>
                    <div className="p-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-sm truncate" title={color.nome}>
                          {color.nome}
                        </span>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => handleEditColor(color)}
                            title="Editar"
                          >
                            <EyeIcon className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-destructive hover:text-destructive"
                            onClick={() => handleRemoveColor(color.id)}
                            title="Remover"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <code className="text-xs bg-muted px-2 py-1 rounded truncate flex-1 mr-2">
                          {formatColorCode(color.codigo)}
                        </code>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-5 w-5"
                          onClick={() => {
                            navigator.clipboard.writeText(color.codigo);
                            toast.success("Código copiado!");
                          }}
                          title="Copiar código"
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="border-t pt-4 mt-4">
          <Button 
            type="button" 
            variant="outline" 
            onClick={onClose} 
            disabled={loading}
          >
            <X className="h-4 w-4 mr-2" /> Cancelar
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={loading || colors.length === 0}
          >
            {loading ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Salvando...
              </>
            ) : (
              <>
                <Check className="h-4 w-4 mr-2" />
                Salvar Cores ({colors.length})
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}