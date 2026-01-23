"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  X, Plus, Trash2, ArrowUpDown, Package, Hash, 
  ListOrdered, Info, AlertTriangle, CheckCircle, 
  MoveVertical, Grid3x3, Eye, ShoppingCart,
  BarChart3, Copy
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface SizesFormModalProps {
  isOpen: boolean;
  product: any;
  onClose: () => void;
  onSave: (sizes: any[]) => void;
}

export function SizesFormModal({ isOpen, product, onClose, onSave }: SizesFormModalProps) {
  const [sizes, setSizes] = useState<any[]>([
    { id: "", nome: "", tipo: "texto", estoque: 0, ordem: 0, ativo: true }
  ]);
  
  const [activeTab, setActiveTab] = useState("manage");
  const [showInactive, setShowInactive] = useState(false);

  useEffect(() => {
    if (product?.produto_tamanhos) {
      const sortedSizes = [...product.produto_tamanhos]
        .sort((a, b) => a.ordem - b.ordem)
        .map(size => ({
          ...size,
          ativo: size.estoque > 0
        }));
      setSizes(sortedSizes);
    }
  }, [product]);

  const addSize = () => {
    const newOrder = sizes.length > 0 ? Math.max(...sizes.map(s => s.ordem)) + 1 : 0;
    const newSize = { 
      nome: "", 
      tipo: "texto", 
      estoque: 10, 
      ordem: newOrder,
      ativo: true 
    };
    setSizes([...sizes, newSize]);
  };

const addSizeTemplate = (template: string) => {
  const templates: Record<string, any[]> = {
    "roupas": [
      { nome: "P", tipo: "texto", estoque: 20, ordem: sizes.length, ativo: true },
      { nome: "M", tipo: "texto", estoque: 30, ordem: sizes.length + 1, ativo: true },
      { nome: "G", tipo: "texto", estoque: 25, ordem: sizes.length + 2, ativo: true },
      { nome: "GG", tipo: "texto", estoque: 15, ordem: sizes.length + 3, ativo: true }
    ],
    "calcados": [
      { nome: "38", tipo: "numerico", estoque: 10, ordem: sizes.length, ativo: true },
      { nome: "39", tipo: "numerico", estoque: 15, ordem: sizes.length + 1, ativo: true },
      { nome: "40", tipo: "numerico", estoque: 20, ordem: sizes.length + 2, ativo: true },
      { nome: "41", tipo: "numerico", estoque: 18, ordem: sizes.length + 3, ativo: true },
      { nome: "42", tipo: "numerico", estoque: 12, ordem: sizes.length + 4, ativo: true }
    ],
    "acessorios": [
      { nome: "Único", tipo: "texto", estoque: 50, ordem: sizes.length, ativo: true }
    ],
    "medidas": [ // Novo template para comprimento
      { nome: "30x30", tipo: "comprimento", estoque: 25, ordem: sizes.length, ativo: true },
      { nome: "40x40", tipo: "comprimento", estoque: 20, ordem: sizes.length + 1, ativo: true },
      { nome: "50x50", tipo: "comprimento", estoque: 15, ordem: sizes.length + 2, ativo: true }
    ]
  };
  
  if (templates[template]) {
    setSizes([...sizes, ...templates[template]]);
  }
};

  const updateSize = (index: number, field: string, value: any) => {
    const newSizes = [...sizes];
    newSizes[index] = { ...newSizes[index], [field]: value };
    
    // Se estoque for 0, marca como inativo
    if (field === 'estoque' && value === 0) {
      newSizes[index].ativo = false;
    } else if (field === 'estoque' && value > 0 && !newSizes[index].ativo) {
      newSizes[index].ativo = true;
    }
    
    setSizes(newSizes);
  };

  const toggleSizeStatus = (index: number) => {
    const newSizes = [...sizes];
    newSizes[index].ativo = !newSizes[index].ativo;
    setSizes(newSizes);
  };

  const removeSize = (index: number) => {
    if (sizes.length <= 1) return;
    const newSizes = sizes.filter((_, i) => i !== index);
    const reorderedSizes = newSizes.map((size, idx) => ({
      ...size,
      ordem: idx
    }));
    setSizes(reorderedSizes);
  };

  const moveSize = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= sizes.length) return;
    const newSizes = [...sizes];
    const [movedSize] = newSizes.splice(fromIndex, 1);
    newSizes.splice(toIndex, 0, movedSize);
    const reorderedSizes = newSizes.map((size, idx) => ({
      ...size,
      ordem: idx
    }));
    setSizes(reorderedSizes);
  };

  const duplicateSize = (index: number) => {
    const sizeToDuplicate = { ...sizes[index], id: "", nome: `${sizes[index].nome} - Cópia` };
    const newSizes = [...sizes];
    newSizes.splice(index + 1, 0, sizeToDuplicate);
    const reorderedSizes = newSizes.map((size, idx) => ({
      ...size,
      ordem: idx
    }));
    setSizes(reorderedSizes);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validSizes = sizes.filter(s => s.nome.trim() !== "");
    onSave(validSizes);
  };

  // Calcula estatísticas
  const totalStock = sizes.reduce((sum, size) => sum + (size.estoque || 0), 0);
  const activeSizes = sizes.filter(s => s.ativo).length;
  const lowStockSizes = sizes.filter(s => s.estoque > 0 && s.estoque <= 5).length;
  const outOfStockSizes = sizes.filter(s => s.estoque === 0).length;
  const displaySizes = showInactive ? sizes : sizes.filter(s => s.ativo);

  const getStockLevel = (stock: number) => {
    if (stock === 0) return { label: "Esgotado", color: "text-red-500", bg: "bg-red-100", border: "border-red-200" };
    if (stock <= 5) return { label: `Últimas ${stock}`, color: "text-amber-500", bg: "bg-amber-100", border: "border-amber-200" };
    if (stock <= 10) return { label: "Estoque médio", color: "text-yellow-500", bg: "bg-yellow-100", border: "border-yellow-200" };
    return { label: "Em estoque", color: "text-green-500", bg: "bg-green-100", border: "border-green-200" };
  };

const getSizeTypeIcon = (type: string) => {
  switch(type) {
    case "texto": return <span className="text-lg">ABC</span>;
    case "numerico": return <span className="text-lg">123</span>;
    case "comprimento": return <span className="text-lg">CM</span>; 
    default: return <Hash className="h-4 w-4" />;
  }
};

  if (!isOpen) return null;

  return (
    <TooltipProvider>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
        <div className="bg-background rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto border">
          {/* Cabeçalho */}
          <div className="sticky top-0 z-10 bg-background border-b">
            <div className="flex items-center justify-between p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-lg">
                  <Grid3x3 className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    Gerenciador de Tamanhos
                    {/* <Badge variant="outline" className="ml-2">
                      {sizes.length} itens
                    </Badge> */}
                  </h2>
                  <div className="flex items-center gap-3 mt-1">
                    <div className="flex items-center gap-2">
                      <Package className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">{product.nome}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      {/* <Badge variant="secondary" className="gap-1">
                        <CheckCircle className="h-3 w-3" />
                        {activeSizes} ativos
                      </Badge> */}
                      <Badge variant="outline" className="gap-1">
                        {totalStock} unid. total
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full">
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Tabs de navegação */}
            <div className="px-6">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid grid-cols-1">
                  <TabsTrigger value="manage" className="flex items-center gap-2">
                    <ListOrdered className="h-4 w-4" /> Gerenciar
                  </TabsTrigger>
                  {/* <TabsTrigger value="preview" className="flex items-center gap-2">
                    <Eye className="h-4 w-4" /> Visualizar
                  </TabsTrigger> */}
                  {/* <TabsTrigger value="stats" className="flex items-center gap-2">
                    <BarChart3 className="h-4 w-4" /> Estatísticas
                  </TabsTrigger> */}
                  {/* <TabsTrigger value="templates" className="flex items-center gap-2">
                    <Copy className="h-4 w-4" /> Modelos
                  </TabsTrigger> */}
                </TabsList>
              </Tabs>
            </div>
          </div>

          {/* Conteúdo principal */}
          <div className="p-6">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsContent value="manage" className="space-y-4">
                {/* Controles rápidos */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Button 
                      type="button" 
                      onClick={addSize}
                      className="gap-2"
                    >
                      <Plus className="h-4 w-4" /> Novo Tamanho
                    </Button>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={showInactive}
                        onCheckedChange={setShowInactive}
                        id="show-inactive"
                      />
                      <Label htmlFor="show-inactive" className="text-sm">
                        Mostrar inativos
                      </Label>
                    </div>
                  </div>
                  
                  {lowStockSizes > 0 && (
                    <Alert variant="destructive" className="py-2">
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription className="text-sm">
                        {lowStockSizes} tamanho(s) com estoque baixo
                      </AlertDescription>
                    </Alert>
                  )}
                </div>

                {/* Tabela de tamanhos */}
                <div className="border rounded-xl overflow-hidden bg-card">
                  <div className="grid grid-cols-12 gap-4 p-4 bg-muted/30 border-b">
                    <div className="col-span-2">
                      <Label className="text-sm font-medium flex items-center gap-2">
                     Ordem
                      </Label>
                    </div>
                    <div className="col-span-3">
                      <Label className="text-sm font-medium">Tamanho</Label>
                    </div>
                    <div className="col-span-2">
                      <Label className="text-sm font-medium">Tipo</Label>
                    </div>
                    <div className="col-span-3">
                      <Label className="text-sm font-medium">Estoque</Label>
                    </div>
                    <div className="col-span-2">
                      <Label className="text-sm font-medium">Status</Label>
                    </div>
                  </div>

                  <div className="divide-y">
                    {displaySizes.map((size, index) => {
                      const stockLevel = getStockLevel(size.estoque);
                      return (
                        <div 
                          key={index} 
                          className="grid grid-cols-12 gap-4 items-center p-4 hover:bg-muted/10 transition-colors"
                        >
                          {/* Ordem e arrastar */}
                          <div className="col-span-2">
                            <div className="flex items-center gap-2">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => moveSize(index, index - 1)}
                                disabled={index === 0}
                                className="h-8 w-8"
                              >
                                <ArrowUpDown className="h-4 w-4 rotate-90" />
                              </Button>
                              <div className="w-12">
                                <Input
          type="number"
          value={size.ordem}
          onChange={(e) => updateSize(index, "ordem", parseInt(e.target.value) )}
          min="0"
          className="w-12 text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
        />
                              </div>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => moveSize(index, index + 1)}
                                disabled={index === sizes.length - 1}
                                className="h-8 w-8"
                              >
                                <ArrowUpDown className="h-4 w-4 -rotate-90" />
                              </Button>
                            </div>
                          </div>

                          {/* Tamanho */}
                          <div className="col-span-3">
                            <Input
                              placeholder="Nome do tamanho"
                              value={size.nome}
                              onChange={(e) => updateSize(index, "nome", e.target.value)}
                              required
                              className="font-medium"
                            />
                          </div>

                          {/* Tipo */}
                          <div className="col-span-2">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <select
  value={size.tipo}
  onChange={(e) => updateSize(index, "tipo", e.target.value)}
  className="w-full px-3 py-2 border rounded-lg bg-background"
>
  <option value="texto">Texto (P/M/G)</option>
  <option value="numerico">Numérico (38/40/42)</option>
  <option value="comprimento">Comprimento (30x30)</option> {/* TROQUE AQUI */}
</select>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Tipo de exibição do tamanho</p>
                              </TooltipContent>
                            </Tooltip>
                          </div>

                          {/* Estoque */}
                          <div className="col-span-3">
                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <Input
                                  type="number"
                                  value={size.estoque}
                                  onChange={(e) => updateSize(index, "estoque", parseInt(e.target.value) )}
                                  min="0"
                                  className="w-24"
                                />
                                <Badge variant="outline" className={stockLevel.color}>
                                  {stockLevel.label}
                                </Badge>
                              </div>
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                  <div 
                                    className={`h-full ${stockLevel.bg.replace('bg-', 'bg-').replace('-100', '-500')}`}
                                    style={{ width: `${Math.min(100, (size.estoque / 50) * 100)}%` }}
                                  />
                                </div>
                                <span>{(size.estoque / 50 * 100).toFixed(0)}%</span>
                              </div>
                            </div>
                          </div>

                          {/* Status e ações */}
                          <div className="col-span-2">
                            <div className="flex items-center gap-2">
                              <Switch
                                checked={size.ativo}
                                onCheckedChange={() => toggleSizeStatus(index)}
                                className="data-[state=checked]:bg-green-500"
                              />
                              <div className="flex gap-1">
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => duplicateSize(index)}
                                      className="h-8 w-8"
                                    >
                                      <Copy className="h-3 w-3" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>Duplicar tamanho</p>
                                  </TooltipContent>
                                </Tooltip>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => removeSize(index)}
                                      disabled={sizes.length <= 1}
                                      className="h-8 w-8 text-destructive hover:text-destructive"
                                    >
                                      <Trash2 className="h-3 w-3" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>Remover tamanho</p>
                                  </TooltipContent>
                                </Tooltip>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Cartões de ajuda */}
                <div className="grid grid-cols-3 gap-4">
                  <Card className="bg-blue-50 border-blue-200">
                    <CardContent className="pt-6">
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                          <Info className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <h4 className="font-medium text-blue-800">Dica rápida</h4>
                          <p className="text-sm text-blue-700 mt-1">
                             A ordem é o que será mostrado primeiro na lista de tamanhos.
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-amber-50 border-amber-200">
                    <CardContent className="pt-6">
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-amber-100 rounded-lg">
                          <AlertTriangle className="h-5 w-5 text-amber-600" />
                        </div>
                        <div>
                          <h4 className="font-medium text-amber-800">Atenção!</h4>
                          <p className="text-sm text-amber-700 mt-1">
                            Não deixe nenhum campo vazio.
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-green-50 border-green-200">
                    <CardContent className="pt-6">
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-green-100 rounded-lg">
                          <CheckCircle className="h-5 w-5 text-green-600" />
                        </div>
                        <div>
                          <h4 className="font-medium text-green-800">Bom trabalho!</h4>
                          <p className="text-sm text-green-700 mt-1">
                            {activeSizes} tamanhos desse produto.
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Preview tab */}
              {/* <TabsContent value="preview" className="space-y-6 m-0">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Eye className="h-5 w-5" />
                      Visualização para o Cliente
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center gap-4">
                        <Badge variant="outline" className="gap-1">
                          <ShoppingCart className="h-3 w-3" />
                          Como será exibido na loja
                        </Badge>
                        <div className="text-sm text-muted-foreground">
                          Tamanhos ordenados por: <strong>Ordem de exibição</strong>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-6 gap-3">
                        {sizes
                          .filter(s => s.ativo)
                          .sort((a, b) => a.ordem - b.ordem)
                          .map((size, idx) => {
                            const stockLevel = getStockLevel(size.estoque);
                            return (
                              <div 
                                key={idx} 
                                className={`
                                  border-2 rounded-lg p-4 text-center transition-all cursor-pointer
                                  hover:scale-105 hover:shadow-lg
                                  ${stockLevel.border} ${stockLevel.bg}
                                  ${size.estoque === 0 ? 'opacity-60' : ''}
                                `}
                              >
                                <div className="flex flex-col items-center gap-2">
                                  <div className="text-lg font-bold">{size.nome}</div>
                                  <div className="text-xs flex items-center gap-1">
                                    {getSizeTypeIcon(size.tipo)}
                                    <span className="text-muted-foreground">•</span>
                                    <span className={stockLevel.color}>
                                      {stockLevel.label}
                                    </span>
                                  </div>
                                  {size.estoque > 0 && (
                                    <div className="text-xs font-medium mt-2">
                                      {size.estoque} unidades
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })
                        }
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent> */}

              {/* Stats tab */}
              <TabsContent value="stats" className="space-y-6 m-0">
                <div className="grid grid-cols-4 gap-4">
                  {[
                    { label: "Estoque Total", value: totalStock, icon: Package, color: "text-blue-600", bg: "bg-blue-100" },
                    { label: "Tamanhos Ativos", value: activeSizes, icon: CheckCircle, color: "text-green-600", bg: "bg-green-100" },
                    { label: "Estoque Baixo", value: lowStockSizes, icon: AlertTriangle, color: "text-amber-600", bg: "bg-amber-100" },
                    { label: "Esgotados", value: outOfStockSizes, icon: X, color: "text-red-600", bg: "bg-red-100" }
                  ].map((stat, idx) => (
                    <Card key={idx}>
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                            <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                          </div>
                          <div className={`p-3 rounded-lg ${stat.bg}`}>
                            <stat.icon className={`h-6 w-6 ${stat.color}`} />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              {/* Templates tab */}
              {/* <TabsContent value="templates" className="space-y-6 m-0">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Copy className="h-5 w-5" />
                      Modelos Prontos
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <p className="text-sm text-muted-foreground">
                        Selecione um modelo pré-configurado para adicionar rapidamente tamanhos comuns:
                      </p>
                      
                      <div className="grid grid-cols-3 gap-4">
  <Button 
    variant="outline" 
    className="h-auto py-6 flex-col gap-3"
    onClick={() => addSizeTemplate("roupas")}
  >
    <div className="text-2xl">👕</div>
    <div>
      <div className="font-medium">Roupas</div>
      <div className="text-xs text-muted-foreground">P, M, G, GG</div>
    </div>
  </Button>
  
  <Button 
    variant="outline" 
    className="h-auto py-6 flex-col gap-3"
    onClick={() => addSizeTemplate("calcados")}
  >
    <div className="text-2xl">👟</div>
    <div>
      <div className="font-medium">Calçados</div>
      <div className="text-xs text-muted-foreground">38, 39, 40, 41, 42</div>
    </div>
  </Button>
  
  <Button 
    variant="outline" 
    className="h-auto py-6 flex-col gap-3"
    onClick={() => addSizeTemplate("medidas")} 
  >
    <div className="text-2xl">📏</div>
    <div>
      <div className="font-medium">Medidas</div>
      <div className="text-xs text-muted-foreground">30x30, 40x40, 50x50</div>
    </div>
  </Button>
</div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent> */}
            </Tabs>

            {/* Botões de ação */}
            <div className="sticky bottom-0 pt-6 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
              <div className="flex justify-between items-center">
                <div className="text-sm text-muted-foreground">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Package className="h-4 w-4" />
                      <span><strong>{totalStock}</strong> unidades totais</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span><strong>{activeSizes}</strong> tamanhos ativos</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button type="button" variant="outline" onClick={onClose}>
                    Cancelar
                  </Button>
                  <Button 
                    type="submit" 
                    onClick={handleSubmit}
                    className="gap-2"
                  >
                    <CheckCircle className="h-4 w-4" />
                    Salvar Tamanhos
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}