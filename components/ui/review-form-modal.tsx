"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { X, Star, User, Image as ImageIcon, Eye, EyeOff, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ReviewFormModalProps {
  isOpen: boolean;
  product: any;
  onClose: () => void;
  onSave: (data: any) => void;
}

export function ReviewFormModal({ isOpen, product, onClose, onSave }: ReviewFormModalProps) {
  const [formData, setFormData] = useState({
    nome_avaliador: "",
    avaliacao: 5,
    comentario: "",
    foto_url: "",
  });

  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);

  // Resetar quando fechar
  useEffect(() => {
    if (!isOpen) {
      setFormData({
        nome_avaliador: "",
        avaliacao: 5,
        comentario: "",
        foto_url: "",
      });
      setImagePreview(null);
      setImageError(null);
    }
  }, [isOpen]);

  // Quando a URL muda, carrega a pré-visualização
  useEffect(() => {
    const loadImagePreview = async () => {
      if (!formData.foto_url.trim()) {
        setImagePreview(null);
        setImageError(null);
        return;
      }

      // Validar URL
      try {
        const url = new URL(formData.foto_url);
        if (!['http:', 'https:'].includes(url.protocol)) {
          setImageError("URL deve começar com http:// ou https://");
          setImagePreview(null);
          return;
        }
      } catch {
        setImageError("URL inválida");
        setImagePreview(null);
        return;
      }

      setLoadingPreview(true);
      setImageError(null);

      // Tentar carregar a imagem
      const img = new window.Image();
      img.src = formData.foto_url;

      img.onload = () => {
        setImagePreview(formData.foto_url);
        setImageError(null);
        setLoadingPreview(false);
      };

      img.onerror = () => {
        setImageError("Não foi possível carregar a imagem. Verifique se a URL está correta.");
        setImagePreview(null);
        setLoadingPreview(false);
      };

      // Timeout após 10 segundos
      setTimeout(() => {
        if (loadingPreview) {
          setImageError("Tempo limite excedido ao carregar imagem");
          setLoadingPreview(false);
        }
      }, 10000);
    };

    // Debounce para evitar muitas requisições
    const timer = setTimeout(() => {
      loadImagePreview();
    }, 500);

    return () => clearTimeout(timer);
  }, [formData.foto_url]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  // Função para remover pré-visualização
  const handleRemoveImage = () => {
    setFormData({ ...formData, foto_url: "" });
    setImagePreview(null);
    setImageError(null);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-background rounded-lg shadow-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-xl font-semibold">Criar Avaliação Artificial</h2>
            <p className="text-sm text-muted-foreground">Para: {product.nome}</p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <Label htmlFor="nome_avaliador">Nome do Avaliador *</Label>
            <Input
              id="nome_avaliador"
              value={formData.nome_avaliador}
              onChange={(e) => setFormData({ ...formData, nome_avaliador: e.target.value })}
              required
              placeholder="Ex: João Silva"
            />
          </div>

          <div>
            <Label>Avaliação *</Label>
            <div className="flex items-center gap-1 mt-2">
              {[1, 2, 3, 4, 5].map((rating) => (
                <Button
                  key={rating}
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setFormData({ ...formData, avaliacao: rating })}
                  className="p-0 h-8 w-8 hover:scale-110 transition-transform"
                >
                  <Star
                    className={`h-6 w-6 ${
                      rating <= formData.avaliacao
                        ? "fill-amber-500 text-amber-500"
                        : "text-gray-300"
                    }`}
                  />
                </Button>
              ))}
              <Badge variant="outline" className="ml-2">
                {formData.avaliacao}/5 estrelas
              </Badge>
            </div>
          </div>

          <div>
            <Label htmlFor="comentario">Comentário *</Label>
            <Textarea
              id="comentario"
              value={formData.comentario}
              onChange={(e) => setFormData({ ...formData, comentario: e.target.value })}
              required
              rows={4}
              placeholder="Escreva um comentário realista..."
              className="min-h-[100px]"
            />
            <p className="text-xs text-muted-foreground mt-1">
              {formData.comentario.length}/500 caracteres
            </p>
          </div>

          <div className="space-y-3">
            <Label htmlFor="foto_url">
              <div className="flex items-center gap-2">
                <ImageIcon className="h-4 w-4" />
                URL da Foto (opcional)
              </div>
            </Label>
            <div className="space-y-2">
              <Input
                id="foto_url"
                type="url"
                value={formData.foto_url}
                onChange={(e) => setFormData({ ...formData, foto_url: e.target.value })}
                placeholder="https://exemplo.com/foto-produto.jpg"
                className="font-mono text-sm"
              />
              
              {loadingPreview && (
                <div className="flex items-center gap-2 text-sm text-blue-600">
                  <div className="h-4 w-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                  Carregando pré-visualização...
                </div>
              )}

              {imageError && (
                <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-md">
                  <AlertCircle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-red-600">{imageError}</span>
                </div>
              )}
            </div>

            {/* Pré-visualização da imagem */}
            {imagePreview && !imageError && (
              <div className="mt-3 space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Pré-visualização:</Label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleRemoveImage}
                    className="h-7 text-xs"
                  >
                    <X className="h-3 w-3 mr-1" />
                    Remover
                  </Button>
                </div>
                
                <div className="relative border rounded-lg overflow-hidden group">
                  <div className="aspect-square bg-gradient-to-br from-gray-50 to-gray-100">
                    <img
                      src={imagePreview}
                      alt="Pré-visualização da foto da avaliação"
                      className="w-full h-full object-cover transition-transform group-hover:scale-105"
                      onError={() => {
                        setImageError("Erro ao carregar imagem");
                        setImagePreview(null);
                      }}
                    />
                  </div>
                  
                  {/* Overlay com informações */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="absolute bottom-0 left-0 right-0 p-3 text-white">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs font-medium truncate">
                            {imagePreview.split('/').pop()}
                          </p>
                          <p className="text-xs opacity-80">
                            Clique para visualizar
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="secondary"
                          size="icon"
                          className="h-8 w-8 bg-white/20 hover:bg-white/30"
                          onClick={() => window.open(imagePreview, '_blank')}
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="text-xs text-muted-foreground flex items-center gap-2">
                  <Eye className="h-3 w-3" />
                  <span>Imagem carregada com sucesso. Será exibida na avaliação.</span>
                </div>
              </div>
            )}

            {/* Dicas de URLs */}
            {!imagePreview && !imageError && (
              <div className="text-xs text-muted-foreground space-y-1 mt-2">
                <p className="font-medium"></p>
                </div>
            )}
          </div>

          {/* Exemplo de avaliação */}
          <div className="p-4 border rounded-lg bg-muted/30">
            <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
              <Eye className="h-4 w-4" />
              Como ficará a avaliação:
            </h4>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-sm">
                    {formData.nome_avaliador || "Nome do Avaliador"}
                  </p>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <Star
                        key={rating}
                        className={`h-3 w-3 ${
                          rating <= formData.avaliacao
                            ? "fill-amber-500 text-amber-500"
                            : "text-gray-300"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                {formData.comentario || "Comentário da avaliação..."}
              </p>
              {imagePreview && (
                <div className="mt-2">
                  <div className="h-20 w-20 rounded overflow-hidden border">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-6 border-t">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" className="min-w-[140px]">
              Criar Avaliação
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}