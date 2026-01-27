// components/ui/media-manager-modal.tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Image, X, Upload, Video, Trash2, Plus } from "lucide-react";
import { Product, ProductMedia } from '@/lib/api-products';
import { uploadAPI } from '@/lib/api-products';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

interface MediaManagerModalProps {
  isOpen: boolean;
  product: Product;
  onClose: () => void;
  onSave: (media: ProductMedia[]) => Promise<void>;
}

export function MediaManagerModal({ isOpen, product, onClose, onSave }: MediaManagerModalProps) {
  const [media, setMedia] = useState<ProductMedia[]>(product.produto_midias || []);
  const [uploading, setUploading] = useState(false);
  const [newMediaUrl, setNewMediaUrl] = useState("");

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach(file => {
        formData.append("files", file);
      });

      const result = await uploadAPI.uploadMultiple(formData);
      
      const newMedia: ProductMedia[] = result.map((url: string, index: number) => ({
        id: `temp-${Date.now()}-${index}`,
        produto_id: product.id!,
        tipo: url.match(/(mp4|avi|mov)$/i) ? "video" : "imagem",
        url,
        created_at: new Date().toISOString()
      }));

      setMedia([...media, ...newMedia]);
    } catch (error) {
      console.error("Erro ao fazer upload:", error);
    } finally {
      setUploading(false);
    }
  };

  const handleAddByUrl = () => {
    if (!newMediaUrl.trim()) return;

    const newMedia: ProductMedia = {
      id: `temp-${Date.now()}`,
      produto_id: product.id!,
      tipo: newMediaUrl.match(/(mp4|avi|mov)$/i) ? "video" : "imagem",
      url: newMediaUrl,
      created_at: new Date().toISOString()
    };

    setMedia([...media, newMedia]);
    setNewMediaUrl("");
  };

  const handleRemoveMedia = (index: number) => {
    setMedia(media.filter((_, i) => i !== index));
  };

  const handleReorderMedia = (fromIndex: number, toIndex: number) => {
    const newMedia = [...media];
    const [moved] = newMedia.splice(fromIndex, 1);
    newMedia.splice(toIndex, 0, moved);
    setMedia(newMedia);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Gerenciar Mídias do Produto</DialogTitle>
        </DialogHeader>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Upload de arquivos */}
          <div className="md:col-span-1 space-y-4">
            <div>
              <Label>Upload de arquivos</Label>
              <div className="mt-2 border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center">
                <input
                  type="file"
                  multiple
                  accept="image/*,video/*"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="media-upload"
                />
                <label htmlFor="media-upload" className="cursor-pointer block">
                  <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-sm text-muted-foreground">
                    Arraste arquivos ou clique para fazer upload
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    Imagens e vídeos até 50MB
                  </p>
                </label>
              </div>
            </div>

            {/* Adicionar por URL */}
            <div>
              <Label>Adicionar por URL</Label>
              <div className="flex gap-2 mt-2">
                <Input
                  placeholder="https://exemplo.com/imagem.jpg"
                  value={newMediaUrl}
                  onChange={(e) => setNewMediaUrl(e.target.value)}
                />
                <Button onClick={handleAddByUrl} disabled={!newMediaUrl.trim()}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Estatísticas */}
            <div className="pt-4 border-t">
              <h4 className="font-medium mb-2">Estatísticas</h4>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Total:</span>
                  <span>{media.length} mídias</span>
                </div>
                <div className="flex justify-between">
                  <span>Imagens:</span>
                  <span>{media.filter(m => m.tipo === "imagem").length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Vídeos:</span>
                  <span>{media.filter(m => m.tipo === "video").length}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Preview das mídias */}
          <div className="md:col-span-2">
            <Label>Pré-visualização</Label>
            {media.length === 0 ? (
              <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-12 text-center mt-2">
                <Image className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  Nenhuma mídia adicionada ainda
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-2">
                {media.map((item, index) => (
                  <div key={item.id} className="relative group">
                    <div className="aspect-square rounded-lg overflow-hidden bg-muted">
                      {item.tipo === "imagem" ? (
                        <img
                          src={item.url}
                          alt={`Mídia ${index + 1}`}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center">
                          <Video className="h-12 w-12 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="destructive"
                        size="icon"
                        onClick={() => handleRemoveMedia(index)}
                        className="h-6 w-6"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                    <div className="mt-1 text-xs truncate">
                      {item.tipo === "imagem" ? "Imagem" : "Vídeo"}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={() => onSave(media)} disabled={uploading}>
            {uploading ? "Salvando..." : "Salvar Alterações"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
