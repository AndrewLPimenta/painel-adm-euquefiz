// components/ui/stock-manager-modal.tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  PackagePlus, 
  PackageMinus, 
  RefreshCw, 
  AlertTriangle,
  CheckCircle,
  X,
  Warehouse,
  TrendingUp,
  TrendingDown
} from "lucide-react";
import { Product, productsAPI } from '@/lib/api-products';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface StockManagerModalProps {
  isOpen: boolean;
  product: Product;
  onClose: () => void;
  onSave: (stockData: any) => Promise<void>;
}

export function StockManagerModal({ isOpen, product, onClose, onSave }: StockManagerModalProps) {
  const [operation, setOperation] = useState<"set" | "add" | "subtract">("set");
  const [quantity, setQuantity] = useState<number>(0);
  const [reason, setReason] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const currentStock = product.estoque_total || product.estoque || 0;
  const stockStatus = product.stats?.estoque_status || "normal";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (operation === "set" && quantity < 0) {
      toast.error("A quantidade não pode ser negativa");
      return;
    }
    
    if ((operation === "add" || operation === "subtract") && quantity <= 0) {
      toast.error("A quantidade deve ser maior que zero");
      return;
    }

    if (operation === "subtract" && quantity > currentStock) {
      toast.error("Não é possível remover mais do que o estoque atual");
      return;
    }

    setLoading(true);
    try {
      await onSave({
        estoque: quantity,
        operacao: operation,
        motivo: reason || `Ajuste de estoque via painel admin - ${operation}`
      });
      toast.success("Estoque atualizado com sucesso!");
      onClose();
    } catch (error) {
      console.error(error);
      toast.error("Erro ao atualizar estoque");
    } finally {
      setLoading(false);
    }
  };

  const calculateNewStock = () => {
    switch (operation) {
      case "set":
        return quantity;
      case "add":
        return currentStock + quantity;
      case "subtract":
        return Math.max(0, currentStock - quantity);
      default:
        return currentStock;
    }
  };

  const getStockStatusInfo = () => {
    const newStock = calculateNewStock();
    
    if (newStock === 0) {
      return {
        color: "text-red-600",
        bg: "bg-red-50",
        border: "border-red-200",
        icon: <AlertTriangle className="h-4 w-4 mr-1" />,
        text: "Esgotado"
      };
    } else if (newStock <= 10) {
      return {
        color: "text-amber-600",
        bg: "bg-amber-50",
        border: "border-amber-200",
        icon: <AlertTriangle className="h-4 w-4 mr-1" />,
        text: "Estoque Baixo"
      };
    } else {
      return {
        color: "text-green-600",
        bg: "bg-green-50",
        border: "border-green-200",
        icon: <CheckCircle className="h-4 w-4 mr-1" />,
        text: "Estoque Normal"
      };
    }
  };

  const stockStatusInfo = getStockStatusInfo();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Warehouse className="h-5 w-5" /> Gerenciar Estoque
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Informações do produto */}
          <div className="space-y-2">
            <Label>Produto</Label>
            <div className="p-3 border rounded-lg bg-muted/50">
              <div className="font-medium truncate">{product.nome}</div>
              <div className="flex items-center justify-between text-sm text-muted-foreground mt-1">
                <span>SKU: {product.id?.slice(0, 8)}</span>
                <Badge 
                  variant="outline" 
                  className={
                    stockStatus === "esgotado" ? "border-red-200 text-red-700" :
                    stockStatus === "baixo" ? "border-amber-200 text-amber-700" :
                    "border-green-200 text-green-700"
                  }
                >
                  {currentStock} un.
                </Badge>
              </div>
            </div>
          </div>

          {/* Seleção de operação */}
          <div className="space-y-2">
            <Label>Operação</Label>
            <RadioGroup 
              value={operation} 
              onValueChange={(value: "set" | "add" | "subtract") => setOperation(value)}
              className="grid grid-cols-3 gap-2"
            >
              <div>
                <RadioGroupItem 
                  value="set" 
                  id="set" 
                  className="peer sr-only" 
                />
                <Label
                  htmlFor="set"
                  className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                >
                  <RefreshCw className="h-5 w-5 mb-2" />
                  <span className="text-sm">Definir</span>
                </Label>
              </div>
              
              <div>
                <RadioGroupItem 
                  value="add" 
                  id="add" 
                  className="peer sr-only" 
                />
                <Label
                  htmlFor="add"
                  className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                >
                  <PackagePlus className="h-5 w-5 mb-2" />
                  <span className="text-sm">Adicionar</span>
                </Label>
              </div>
              
              <div>
                <RadioGroupItem 
                  value="subtract" 
                  id="subtract" 
                  className="peer sr-only" 
                />
                <Label
                  htmlFor="subtract"
                  className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                >
                  <PackageMinus className="h-5 w-5 mb-2" />
                  <span className="text-sm">Remover</span>
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Quantidade */}
          <div className="space-y-2">
            <Label htmlFor="quantity">
              {operation === "set" && "Definir estoque para"}
              {operation === "add" && "Adicionar quantidade"}
              {operation === "subtract" && "Remover quantidade"}
            </Label>
            <div className="relative">
              <Input
                id="quantity"
                type="number"
                min="0"
                step="1"
                value={quantity || ""}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
                placeholder="Digite a quantidade"
                required
                className="pr-10"
              />
              <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                unidades
              </span>
            </div>
          </div>

          {/* Motivo */}
          <div className="space-y-2">
            <Label htmlFor="reason">Motivo (opcional)</Label>
            <Textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Ex: Reposição de estoque, Devolução de cliente, Ajuste de inventário..."
              rows={3}
            />
          </div>

          {/* Resumo */}
          <div className={`p-3 border rounded-lg ${stockStatusInfo.bg} ${stockStatusInfo.border}`}>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Resumo da Operação</span>
                <Badge 
                  variant="outline" 
                  className={`${stockStatusInfo.color} ${stockStatusInfo.border}`}
                >
                  {stockStatusInfo.icon}
                  {stockStatusInfo.text}
                </Badge>
              </div>
              
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Estoque atual:</span>
                    <span className="font-medium">{currentStock}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Operação:</span>
                    <span className="font-medium">
                      {operation === "set" && `Definir para ${quantity}`}
                      {operation === "add" && `Adicionar ${quantity}`}
                      {operation === "subtract" && `Remover ${quantity}`}
                    </span>
                  </div>
                </div>
                
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Variação:</span>
                    <span className={`font-medium flex items-center ${
                      operation === "add" ? "text-green-600" :
                      operation === "subtract" ? "text-red-600" : "text-blue-600"
                    }`}>
                      {operation === "add" && <TrendingUp className="h-3 w-3 mr-1" />}
                      {operation === "subtract" && <TrendingDown className="h-3 w-3 mr-1" />}
                      {operation === "add" ? `+${quantity}` : 
                       operation === "subtract" ? `-${quantity}` : 
                       `${quantity - currentStock > 0 ? "+" : ""}${quantity - currentStock}`}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="border-t pt-2 mt-2">
                <div className="flex items-center justify-between font-bold text-lg">
                  <span>Novo estoque:</span>
                  <span className={`${stockStatusInfo.color}`}>
                    {calculateNewStock()} unidades
                  </span>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              <X className="h-4 w-4 mr-2" /> Cancelar
            </Button>
            <Button type="submit" disabled={loading || quantity < 0}>
              {loading ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Processando...
                </>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Confirmar Alteração
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}