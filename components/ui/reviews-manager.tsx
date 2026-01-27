"use client"

import { useState, useEffect } from "react"
import { reviewsAPI, type Review } from "@/lib/api--products"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "sonner"
import { Plus, Star, Trash2, Loader2, MessageSquare, CheckCircle, XCircle, Clock, User } from "lucide-react"
import { cn } from "@/lib/utils"

interface ReviewsManagerProps {
  productId: string
  productName: string
}

export function ReviewsManager({ productId, productName }: ReviewsManagerProps) {
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [saving, setSaving] = useState(false)
  const [sortBy, setSortBy] = useState<'newest' | 'highest' | 'lowest'>('newest')
  
  const [newReview, setNewReview] = useState({
    nome_avaliador: "",
    avaliacao: 5,
    comentario: "",
    foto_url: "",
  })

  useEffect(() => {
    loadReviews()
  }, [productId, sortBy])

  const loadReviews = async () => {
    try {
      setLoading(true)
      const response = await reviewsAPI.getByProduct(productId, { sort: sortBy, limit: 50 })
      setReviews(response.data || response.reviews || [])
    } catch (error) {
      console.log("[v0] Error loading reviews:", error)
      toast.error("Erro ao carregar avaliações")
    } finally {
      setLoading(false)
    }
  }

  const handleCreateReview = async () => {
    if (!newReview.nome_avaliador.trim()) {
      toast.error("Nome do avaliador é obrigatório")
      return
    }
    if (!newReview.comentario.trim()) {
      toast.error("Comentário é obrigatório")
      return
    }

    try {
      setSaving(true)
      await reviewsAPI.createArtificial(productId, {
        nome_avaliador: newReview.nome_avaliador.trim(),
        avaliacao: newReview.avaliacao,
        comentario: newReview.comentario.trim(),
        foto_url: newReview.foto_url.trim() || undefined,
      })
      toast.success("Avaliação criada com sucesso!")
      setShowCreateDialog(false)
      setNewReview({ nome_avaliador: "", avaliacao: 5, comentario: "", foto_url: "" })
      loadReviews()
    } catch (error) {
      console.log("[v0] Error creating review:", error)
      toast.error("Erro ao criar avaliação")
    } finally {
      setSaving(false)
    }
  }

  const handleUpdateStatus = async (reviewId: string, status: 'ativo' | 'rejeitado') => {
    try {
      await reviewsAPI.updateStatus(reviewId, status)
      toast.success(status === 'ativo' ? "Avaliação aprovada!" : "Avaliação rejeitada!")
      loadReviews()
    } catch (error) {
      console.log("[v0] Error updating review status:", error)
      toast.error("Erro ao atualizar status")
    }
  }

  const handleDeleteReview = async (reviewId: string) => {
    try {
      await reviewsAPI.delete(reviewId)
      toast.success("Avaliação excluída!")
      loadReviews()
    } catch (error) {
      console.log("[v0] Error deleting review:", error)
      toast.error("Erro ao excluir avaliação")
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ativo':
        return <Badge variant="default" className="bg-green-500"><CheckCircle className="h-3 w-3 mr-1" />Aprovada</Badge>
      case 'rejeitado':
        return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />Rejeitada</Badge>
      case 'pendente':
        return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />Pendente</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const averageRating = reviews.length > 0
    ? reviews.reduce((acc, r) => acc + r.avaliacao, 0) / reviews.length
    : 0

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex gap-4 p-4 border rounded-lg">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Star className="h-5 w-5" />
            Avaliações do Produto
          </CardTitle>
          <CardDescription>
            Gerencie as avaliações de {productName}
          </CardDescription>
          {reviews.length > 0 && (
            <div className="flex items-center gap-2 mt-2">
              <div className="flex">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star 
                    key={i}
                    className={cn(
                      "h-5 w-5",
                      i < Math.round(averageRating) 
                        ? "fill-yellow-400 text-yellow-400" 
                        : "text-muted-foreground"
                    )}
                  />
                ))}
              </div>
              <span className="font-semibold">{averageRating.toFixed(1)}</span>
              <span className="text-muted-foreground">({reviews.length} avaliações)</span>
            </div>
          )}
        </div>
        <div className="flex gap-2">
          <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Ordenar por" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Mais recentes</SelectItem>
              <SelectItem value="highest">Maior nota</SelectItem>
              <SelectItem value="lowest">Menor nota</SelectItem>
            </SelectContent>
          </Select>
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-1" />
                Nova Avaliação
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Criar Nova Avaliação</DialogTitle>
                <DialogDescription>
                  Adicione uma avaliação artificial para este produto
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="reviewer-name">Nome do Avaliador</Label>
                  <Input
                    id="reviewer-name"
                    placeholder="Ex: João Silva"
                    value={newReview.nome_avaliador}
                    onChange={(e) => setNewReview(prev => ({ ...prev, nome_avaliador: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Nota</Label>
                  <div className="flex gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setNewReview(prev => ({ ...prev, avaliacao: i + 1 }))}
                        className="p-1 hover:scale-110 transition-transform"
                      >
                        <Star 
                          className={cn(
                            "h-8 w-8 transition-colors",
                            i < newReview.avaliacao 
                              ? "fill-yellow-400 text-yellow-400" 
                              : "text-muted-foreground hover:text-yellow-300"
                          )}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="review-comment">Comentário</Label>
                  <Textarea
                    id="review-comment"
                    placeholder="Escreva o comentário da avaliação..."
                    value={newReview.comentario}
                    onChange={(e) => setNewReview(prev => ({ ...prev, comentario: e.target.value }))}
                    rows={4}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="review-photo">URL da Foto (opcional)</Label>
                  <Input
                    id="review-photo"
                    placeholder="https://exemplo.com/foto.jpg"
                    value={newReview.foto_url}
                    onChange={(e) => setNewReview(prev => ({ ...prev, foto_url: e.target.value }))}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleCreateReview} disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                  Criar Avaliação
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {reviews.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <MessageSquare className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>Nenhuma avaliação para este produto</p>
            <p className="text-sm">Adicione avaliações usando o botão acima</p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <div 
                key={review.id}
                className="p-4 rounded-lg border bg-card"
              >
                <div className="flex items-start justify-between">
                  <div className="flex gap-3">
                    <Avatar>
                      {review.foto_url ? (
                        <AvatarImage src={review.foto_url || "/placeholder.svg"} alt={review.nome_avaliador} />
                      ) : null}
                      <AvatarFallback>
                        <User className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{review.nome_avaliador}</p>
                        {getStatusBadge(review.status)}
                        {review.verified_purchase && (
                          <Badge variant="outline" className="text-green-600 border-green-600">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Compra verificada
                          </Badge>
                        )}
                        {review.admin_created && (
                          <Badge variant="outline" className="text-blue-600 border-blue-600">
                            Admin
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star 
                              key={i}
                              className={cn(
                                "h-4 w-4",
                                i < review.avaliacao 
                                  ? "fill-yellow-400 text-yellow-400" 
                                  : "text-muted-foreground"
                              )}
                            />
                          ))}
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {new Date(review.created_at).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {review.status === 'pendente' && (
                      <>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          className="text-green-600 hover:text-green-700 hover:bg-green-50"
                          onClick={() => handleUpdateStatus(review.id, 'ativo')}
                        >
                          <CheckCircle className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          onClick={() => handleUpdateStatus(review.id, 'rejeitado')}
                        >
                          <XCircle className="h-4 w-4" />
                        </Button>
                      </>
                    )}
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Excluir avaliação?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Esta ação não pode ser desfeita. A avaliação de "{review.nome_avaliador}" será permanentemente excluída.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction 
                            onClick={() => handleDeleteReview(review.id)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Excluir
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
                <p className="mt-3 text-foreground">{review.comentario}</p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
