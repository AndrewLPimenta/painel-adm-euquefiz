// app/admin/products/avaliacoesdoproduto/[id]/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { reviewsAPI } from "@/lib/api-products";
import { productsAPI } from "@/lib/api-products";
import {
  ArrowLeft,
  Star,
  CheckCircle,
  XCircle,
  Plus,
  Trash2,
  Edit,
  MessageSquare,
  User,
  Calendar,
  ShoppingBag,
  Search,
  Filter,
  Eye,
  ExternalLink,
  ThumbsUp,
  AlertCircle,
  Image as ImageIcon
} from "lucide-react";

interface Review {
  id: string;
  nome_avaliador: string;
  avaliacao: number;
  comentario: string;
  foto_url?: string;
  verified_purchase: boolean;
  admin_created: boolean;
  status: 'ativo' | 'pendente' | 'rejeitado';
  created_at: string;
  produto?: {
    nome: string;
  };
  pedido?: {
    id: string;
    numero: string;
  };
}

interface Product {
  id: string;
  nome: string;
  avaliacao: number;
  avaliacoes_count: number;
  imagem_url?: string;
}

export default function ProductReviewsPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params.id as string;
  
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    5: 0, 4: 0, 3: 0, 2: 0, 1: 0
  });
  
  const [filters, setFilters] = useState({
    page: 1,
    limit: 20,
    sort: 'newest' as 'newest' | 'highest' | 'lowest',
    status: '' as '' | 'ativo' | 'pendente' | 'rejeitado',
  });
  
  // Dados para criação de avaliação artificial
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [newReview, setNewReview] = useState({
    nome_avaliador: "",
    avaliacao: 5,
    comentario: "",
    foto_url: "",
  });
  const [creating, setCreating] = useState(false);

  // Carregar dados
  useEffect(() => {
    if (productId) {
      loadData();
    }
  }, [productId, filters]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Carregar produto
      const productData = await productsAPI.getComplete(productId);
      setProduct(productData.data);
      
      // Carregar avaliações
      const reviewsData = await reviewsAPI.getByProduct(productId, {
        page: filters.page,
        limit: filters.limit,
        sort: filters.sort,
      });
      
      setReviews(reviewsData.data || []);
      setStats(reviewsData.stats || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 });
    } catch (error) {
      console.error("Erro ao carregar avaliações:", error);
      alert("Erro ao carregar avaliações");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (reviewId: string, status: 'ativo' | 'rejeitado') => {
    try {
      await reviewsAPI.updateStatus(reviewId, status);
      alert(`Avaliação ${status === 'ativo' ? 'aprovada' : 'rejeitada'} com sucesso!`);
      loadData();
    } catch (error) {
      console.error("Erro ao alterar status:", error);
      alert("Erro ao alterar status da avaliação");
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    if (!confirm("Tem certeza que deseja excluir esta avaliação? Esta ação não pode ser desfeita.")) return;
    
    try {
      await reviewsAPI.delete(reviewId);
      alert("Avaliação excluída com sucesso!");
      loadData();
    } catch (error) {
      console.error("Erro ao excluir avaliação:", error);
      alert("Erro ao excluir avaliação");
    }
  };

  const handleCreateReview = async () => {
    if (!newReview.nome_avaliador.trim()) {
      alert("Nome do avaliador é obrigatório");
      return;
    }

    if (!newReview.comentario.trim()) {
      alert("Comentário é obrigatório");
      return;
    }

    try {
      setCreating(true);
      await reviewsAPI.createArtificial(productId, newReview);
      
      alert("✅ Avaliação artificial criada com sucesso!");
      setShowCreateModal(false);
      setNewReview({
        nome_avaliador: "",
        avaliacao: 5,
        comentario: "",
        foto_url: "",
      });
      loadData();
    } catch (error) {
      console.error("Erro ao criar avaliação:", error);
      alert("Erro ao criar avaliação");
    } finally {
      setCreating(false);
    }
  };

  const renderStars = (rating: number, size: 'sm' | 'md' | 'lg' = 'md') => {
    const starSize = size === 'sm' ? 14 : size === 'md' ? 16 : 20;
    
    return (
      <div className="flex">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={starSize}
            className={`${
              star <= rating
                ? "text-yellow-500 fill-current"
                : "text-gray-300"
            } ${size === 'lg' ? 'mr-0.5' : ''}`}
          />
        ))}
      </div>
    );
  };

  // Preview da avaliação
  const PreviewReview = () => {
    const reviewData = {
      ...newReview,
      created_at: new Date().toISOString(),
      verified_purchase: false,
      admin_created: true,
      status: 'ativo' as const,
    };

    return (
      <div className="bg-background rounded-xl shadow-lg border p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Eye size={20} className="text-blue-600" />
            Pré-visualização (como ficará na loja)
          </h3>
          <button
            onClick={() => setShowPreview(false)}
            className="text-gray-500 hover:text-gray-700"
          >
            ✕
          </button>
        </div>
        
        {/* Simulação de como aparece na loja */}
        <div className="bg-white rounded-lg border p-6">
          <div className="flex items-start gap-4">
            {/* Avatar */}
            <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center text-blue-600 font-semibold">
              {reviewData.nome_avaliador.charAt(0).toUpperCase()}
            </div>
            
            <div className="flex-1">
              {/* Cabeçalho */}
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="font-semibold text-gray-900">
                  {reviewData.nome_avaliador || "Nome do Cliente"}
                </span>
                <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                  Avaliação artificial
                </span>
                <span className="text-sm text-gray-500">
                  • Hoje
                </span>
              </div>
              
              {/* Estrelas */}
              <div className="flex items-center gap-2 mb-3">
                {renderStars(reviewData.avaliacao, 'md')}
                <span className="text-sm text-gray-600">{reviewData.avaliacao}/5</span>
              </div>
              
              {/* Comentário */}
              <p className="text-gray-700 mb-4">
                {reviewData.comentario || "Comentário da avaliação aparecerá aqui..."}
              </p>
              
              {/* Foto (se houver) */}
              {reviewData.foto_url && (
                <div className="mt-3">
                  <div className="text-xs text-gray-500 mb-2 flex items-center gap-1">
                    <ImageIcon size={12} />
                    Foto enviada pelo cliente
                  </div>
                  <img
                    src={reviewData.foto_url}
                    alt="Pré-visualização"
                    className="h-48 w-auto rounded-lg object-cover border"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x300?text=Imagem+exemplo';
                    }}
                  />
                </div>
              )}
              
              {/* Ações da loja */}
              <div className="flex items-center gap-4 mt-4 pt-4 border-t text-sm">
                <button className="flex items-center gap-1 text-gray-600 hover:text-gray-900">
                  <ThumbsUp size={16} />
                  Útil
                </button>
                <button className="text-gray-600 hover:text-gray-900">
                  Responder
                </button>
                <button className="text-gray-600 hover:text-gray-900">
                  Denunciar
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-4 p-3 bg-blue-50 rounded-lg text-sm text-blue-700">
          <div className="flex items-start gap-2">
            <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium">Esta é uma avaliação artificial:</p>
              <ul className="mt-1 space-y-1">
                <li>• Aparecerá com o selo "Avaliação artificial"</li>
                <li>• Não será marcada como "Compra verificada"</li>
                <li>• Pode ser editada ou excluída a qualquer momento</li>
                <li>• Contribui para a média de avaliações do produto</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Carregando avaliações...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center p-8 bg-white rounded-2xl shadow-lg border">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle size={32} className="text-red-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-900">Produto não encontrado</h3>
          <p className="text-gray-600 mt-2">O produto que você está procurando não existe ou foi removido.</p>
          <Link
            href="/admin/products"
            className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <ArrowLeft size={18} />
            Voltar para produtos
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="bg-white rounded-2xl shadow-lg border p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Link
                href={`/admin/products/${productId}`}
                className="p-2.5 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
              >
                <ArrowLeft size={20} />
              </Link>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Gestão de Avaliações</h1>
                <div className="flex flex-wrap items-center gap-3 mt-2">
                  <p className="text-gray-600">
                    Produto: <span className="font-semibold text-gray-900">{product.nome}</span>
                  </p>
                  <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                    {product.avaliacoes_count || 0} avaliações
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex gap-3">
              <Link
                href={`/produto/${productId}`}
                target="_blank"
                className="px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg flex items-center gap-2 hover:bg-gray-50 transition-colors"
              >
                <ExternalLink size={18} />
                Ver na loja
              </Link>
              <button
                onClick={() => setShowCreateModal(true)}
                className="px-6 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg flex items-center gap-2 hover:from-green-700 hover:to-emerald-700 transition-all shadow-md hover:shadow-lg"
              >
                <Plus size={20} />
                Criar Avaliação
              </button>
            </div>
          </div>
          
          {/* Estatísticas */}
          <div className="mt-8 grid grid-cols-2 md:grid-cols-6 gap-4">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border border-blue-200 p-5">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-700">{product.avaliacao.toFixed(1) || "0.0"}</div>
                <div className="flex justify-center mt-2">
                  {renderStars(product.avaliacao || 0)}
                </div>
                <p className="text-sm text-blue-600 font-medium mt-2">Média geral</p>
              </div>
            </div>
            
            {[5, 4, 3, 2, 1].map((rating) => (
              <div 
                key={rating} 
                className={`rounded-xl border p-5 transition-all hover:scale-[1.02] ${
                  rating >= 4 ? 'bg-gradient-to-br from-green-50 to-emerald-50 border-green-200' :
                  rating === 3 ? 'bg-gradient-to-br from-yellow-50 to-amber-50 border-yellow-200' :
                  'bg-gradient-to-br from-red-50 to-orange-50 border-red-200'
                }`}
              >
                <div className="text-center">
                  <div className={`text-2xl font-bold ${
                    rating >= 4 ? 'text-green-700' :
                    rating === 3 ? 'text-yellow-700' :
                    'text-red-700'
                  }`}>
                    {stats[rating as keyof typeof stats]}
                  </div>
                  <div className="flex justify-center mt-2">
                    {renderStars(rating, 'sm')}
                  </div>
                  <p className="text-sm text-gray-600 mt-2">{rating} estrela{rating !== 1 ? 's' : ''}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Lista de avaliações */}
        <div className="lg:col-span-3">
          {/* Filtros */}
          <div className="bg-white rounded-2xl shadow border p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <Filter size={16} />
                  Ordenar por
                </label>
                <select
                  value={filters.sort}
                  onChange={(e) => setFilters({ ...filters, sort: e.target.value as any })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="newest">Mais recentes</option>
                  <option value="highest">Maior avaliação</option>
                  <option value="lowest">Menor avaliação</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value as any })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Todos os status</option>
                  <option value="ativo">✅ Aprovadas</option>
                  <option value="pendente">⏳ Pendentes</option>
                  <option value="rejeitado">❌ Rejeitadas</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Itens por página
                </label>
                <select
                  value={filters.limit}
                  onChange={(e) => setFilters({ ...filters, limit: parseInt(e.target.value) })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="10">10 itens</option>
                  <option value="20">20 itens</option>
                  <option value="50">50 itens</option>
                  <option value="100">100 itens</option>
                </select>
              </div>
              
              <div className="flex items-end">
                <button
                  onClick={() => setFilters({
                    page: 1,
                    limit: 20,
                    sort: 'newest',
                    status: '',
                  })}
                  className="w-full px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Limpar filtros
                </button>
              </div>
            </div>
          </div>

          {/* Se não há avaliações */}
          {reviews.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-lg border overflow-hidden">
              <div className="p-8 md:p-12 text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <MessageSquare size={36} className="text-blue-600" />
                </div>
                
                <h3 className="text-2xl font-bold text-gray-900 mb-3">
                  {filters.status ? 
                    `Nenhuma avaliação ${filters.status === 'ativo' ? 'aprovada' : filters.status === 'pendente' ? 'pendente' : 'rejeitada'}` :
                    "Nenhuma avaliação ainda"
                  }
                </h3>
                
                <p className="text-gray-600 mb-8 max-w-md mx-auto">
                  {filters.status ? 
                    "Tente mudar os filtros para ver outras avaliações." :
                    "Este produto ainda não recebeu avaliações. Que tal criar a primeira para incentivar outras compras?"
                  }
                </p>
                
                {!filters.status && (
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <button
                      onClick={() => setShowCreateModal(true)}
                      className="px-8 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg flex items-center justify-center gap-2 hover:from-green-700 hover:to-emerald-700 transition-all shadow-lg"
                    >
                      <Plus size={20} />
                      Criar Primeira Avaliação
                    </button>
                    
                    <button
                      onClick={() => setShowPreview(true)}
                      className="px-8 py-3 border-2 border-blue-600 text-blue-600 rounded-lg flex items-center justify-center gap-2 hover:bg-blue-50 transition-colors"
                    >
                      <Eye size={20} />
                      Ver Pré-visualização
                    </button>
                  </div>
                )}
                
                {/* Preview da avaliação artificial quando não há avaliações */}
                {!filters.status && !reviews.length && showPreview && (
                  <div className="mt-8">
                    <PreviewReview />
                  </div>
                )}
              </div>
            </div>
          ) : (
            <>
              {/* Lista de avaliações */}
              <div className="space-y-4">
                {reviews.map((review) => (
                  <div key={review.id} className="bg-white rounded-2xl shadow-lg border hover:shadow-xl transition-all duration-300 overflow-hidden">
                    <div className="p-6">
                      <div className="flex flex-col lg:flex-row lg:items-start gap-6">
                        {/* Coluna esquerda - Informações do usuário */}
                        <div className="lg:w-1/4">
                          <div className="flex lg:flex-col items-center lg:items-start gap-4">
                            <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center text-xl font-bold text-purple-700">
                              {review.nome_avaliador.charAt(0).toUpperCase()}
                            </div>
                            
                            <div>
                              <h3 className="font-bold text-lg text-gray-900">{review.nome_avaliador}</h3>
                              
                              <div className="flex items-center gap-2 mt-2">
                                {renderStars(review.avaliacao, 'sm')}
                                <span className="text-sm font-medium text-gray-700">{review.avaliacao}/5</span>
                              </div>
                              
                              <div className="flex flex-wrap gap-2 mt-3">
                                {review.verified_purchase && (
                                  <span className="px-2.5 py-1 bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 text-xs font-medium rounded-full flex items-center gap-1">
                                    <ShoppingBag size={12} />
                                    Compra verificada
                                  </span>
                                )}
                                
                                {review.admin_created && (
                                  <span className="px-2.5 py-1 bg-gradient-to-r from-blue-100 to-cyan-100 text-blue-800 text-xs font-medium rounded-full">
                                    🎯 Artificial
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          <div className="mt-4 lg:mt-6 space-y-2 text-sm text-gray-600">
                            <div className="flex items-center gap-2">
                              <Calendar size={14} />
                              {new Date(review.created_at).toLocaleDateString('pt-BR')}
                            </div>
                            
                            {review.pedido && (
                              <div className="flex items-center gap-2">
                                <ShoppingBag size={14} />
                                Pedido #{review.pedido.numero}
                              </div>
                            )}
                            
                            <div className={`flex items-center gap-2 ${
                              review.status === 'ativo' ? 'text-green-600' :
                              review.status === 'pendente' ? 'text-yellow-600' :
                              'text-red-600'
                            }`}>
                              <div className={`w-2 h-2 rounded-full ${
                                review.status === 'ativo' ? 'bg-green-500' :
                                review.status === 'pendente' ? 'bg-yellow-500' :
                                'bg-red-500'
                              }`} />
                              {review.status === 'ativo' ? 'Aprovada' :
                               review.status === 'pendente' ? 'Pendente' : 'Rejeitada'}
                            </div>
                          </div>
                        </div>
                        
                        {/* Coluna direita - Conteúdo */}
                        <div className="lg:w-3/4">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                                {review.comentario}
                              </p>
                              
                              {review.foto_url && (
                                <div className="mt-4">
                                  <div className="text-xs text-gray-500 mb-2 flex items-center gap-1">
                                    <ImageIcon size={12} />
                                    Foto da avaliação
                                  </div>
                                  <img
                                    src={review.foto_url}
                                    alt="Foto da avaliação"
                                    className="max-w-xs h-48 rounded-lg object-cover border shadow-sm"
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x300?text=Imagem+não+encontrada';
                                    }}
                                  />
                                </div>
                              )}
                            </div>
                            
                            {/* Ações */}
                            <div className="flex gap-2 ml-4">
                              {review.status === 'pendente' && (
                                <>
                                  <button
                                    onClick={() => handleStatusChange(review.id, 'ativo')}
                                    className="p-2.5 text-green-600 bg-green-50 hover:bg-green-100 rounded-xl transition-colors"
                                    title="Aprovar avaliação"
                                  >
                                    <CheckCircle size={20} />
                                  </button>
                                  <button
                                    onClick={() => handleStatusChange(review.id, 'rejeitado')}
                                    className="p-2.5 text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors"
                                    title="Rejeitar avaliação"
                                  >
                                    <XCircle size={20} />
                                  </button>
                                </>
                              )}
                              
                              <button
                                onClick={() => handleDeleteReview(review.id)}
                                className="p-2.5 text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors"
                                title="Excluir avaliação"
                              >
                                <Trash2 size={20} />
                              </button>
                            </div>
                          </div>
                          
                          {/* Respostas (se houver) - Futura implementação */}
                          <div className="mt-6 pt-6 border-t">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <ThumbsUp size={16} />
                                <span>0 pessoas acharam útil</span>
                              </div>
                              <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">
                                Responder como loja
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Paginação */}
              {reviews.length > 0 && (
                <div className="mt-8 bg-white rounded-2xl shadow border p-6">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="text-sm text-gray-600">
                      Mostrando {reviews.length} avaliação{reviews.length !== 1 ? 'es' : ''}
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
                        disabled={filters.page === 1}
                        className="px-5 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        ← Anterior
                      </button>
                      
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1.5 bg-blue-100 text-blue-700 rounded-lg font-medium">
                          Página {filters.page}
                        </span>
                      </div>
                      
                      <button
                        onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
                        disabled={reviews.length < filters.limit}
                        className="px-5 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        Próxima →
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Resumo das avaliações */}
          <div className="bg-white rounded-2xl shadow-lg border overflow-hidden">
            <div className="p-6 border-b">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                📊 Distribuição das Notas
              </h2>
            </div>
            
            <div className="p-6 space-y-5">
              {[5, 4, 3, 2, 1].map((rating) => {
                const count = stats[rating as keyof typeof stats];
                const percentage = product.avaliacoes_count > 0 
                  ? Math.round((count / product.avaliacoes_count) * 100)
                  : 0;
                
                return (
                  <div key={rating} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex">
                          {renderStars(rating, 'sm')}
                        </div>
                        <span className="text-sm font-medium text-gray-700">{rating}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-24 bg-gray-200 rounded-full h-2.5">
                          <div 
                            className={`h-2.5 rounded-full ${
                              rating >= 4 ? 'bg-green-500' :
                              rating === 3 ? 'bg-yellow-500' :
                              'bg-red-500'
                            }`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-gray-900 min-w-[40px]">
                          {count}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            
            <div className="border-t p-6 bg-gray-50">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-700">Total de avaliações:</span>
                  <span className="text-lg font-bold text-gray-900">{product.avaliacoes_count || 0}</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-700">Média geral:</span>
                  <div className="flex items-center gap-2">
                    {renderStars(product.avaliacao || 0, 'sm')}
                    <span className="text-lg font-bold text-gray-900">{product.avaliacao.toFixed(1) || "0.0"}/5</span>
                  </div>
                </div>
                
                <div className="pt-4 border-t">
                  <button
                    onClick={() => setShowPreview(true)}
                    className="w-full py-3 border-2 border-blue-600 text-blue-600 rounded-lg flex items-center justify-center gap-2 hover:bg-blue-50 transition-colors font-medium"
                  >
                    <Eye size={18} />
                    Ver Pré-visualização
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Dicas rápidas */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-6">
            <h3 className="font-bold text-blue-800 mb-4 flex items-center gap-2">
              💡 Dicas Rápidas
            </h3>
            <ul className="space-y-3 text-sm text-blue-700">
              <li className="flex items-start gap-2">
                <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center mt-0.5 flex-shrink-0">
                  <span className="text-xs font-bold">1</span>
                </div>
                <span><strong>Aprove avaliações</strong> de compras verificadas primeiro</span>
              </li>
              <li className="flex items-start gap-2">
                <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center mt-0.5 flex-shrink-0">
                  <span className="text-xs font-bold">2</span>
                </div>
                <span><strong>Avaliações artificiais</strong> são marcadas automaticamente</span>
              </li>
              <li className="flex items-start gap-2">
                <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center mt-0.5 flex-shrink-0">
                  <span className="text-xs font-bold">3</span>
                </div>
                <span><strong>Rejeite avaliações</strong> com linguagem inadequada</span>
              </li>
              <li className="flex items-start gap-2">
                <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center mt-0.5 flex-shrink-0">
                  <span className="text-xs font-bold">4</span>
                </div>
                <span><strong>Use avaliações artificiais</strong> para produtos novos</span>
              </li>
              <li className="flex items-start gap-2">
                <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center mt-0.5 flex-shrink-0">
                  <span className="text-xs font-bold">5</span>
                </div>
                <span><strong>Responda</strong> a avaliações negativas de forma profissional</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Modal para criar avaliação artificial */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto animate-fade-in">
            {/* Header do modal */}
            <div className="sticky top-0 bg-white border-b p-6 z-10">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <Plus size={24} className="text-green-600" />
                  Criar Avaliação Artificial
                </h3>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  disabled={creating}
                >
                  ✕
                </button>
              </div>
              <p className="text-gray-600 mt-2">
                Esta avaliação aparecerá como "Avaliação artificial" na loja
              </p>
            </div>
            
            <div className="p-6">
              {/* Pré-visualização no modal */}
              {showPreview && (
                <div className="mb-6">
                  <PreviewReview />
                </div>
              )}
              
              <div className="space-y-6">
                {/* Nome do avaliador */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Nome do Avaliador *
                  </label>
                  <input
                    type="text"
                    value={newReview.nome_avaliador}
                    onChange={(e) => setNewReview({ ...newReview, nome_avaliador: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Ex: Maria Silva"
                  />
                  <p className="text-xs text-gray-500 mt-2">Como aparecerá na avaliação</p>
                </div>
                
                {/* Avaliação (estrelas) */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Avaliação *
                  </label>
                  <div className="flex gap-2 mb-4">
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <button
                        key={rating}
                        type="button"
                        onClick={() => setNewReview({ ...newReview, avaliacao: rating })}
                        className={`flex-1 py-4 rounded-xl transition-all ${
                          newReview.avaliacao === rating
                            ? 'bg-gradient-to-br from-yellow-50 to-amber-50 border-2 border-yellow-500 shadow-md'
                            : 'bg-gray-50 hover:bg-gray-100 border border-gray-300'
                        }`}
                      >
                        <div className="flex justify-center">
                          {renderStars(rating, 'lg')}
                        </div>
                        <div className={`text-center mt-2 font-medium ${
                          newReview.avaliacao === rating ? 'text-yellow-700' : 'text-gray-600'
                        }`}>
                          {rating}/5
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
                
                {/* Comentário */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Comentário *
                  </label>
                  <textarea
                    value={newReview.comentario}
                    onChange={(e) => setNewReview({ ...newReview, comentario: e.target.value })}
                    rows={5}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                    placeholder="Escreva um comentário realista para a avaliação. Ex: 'Produto de excelente qualidade, superou minhas expectativas!'"
                  />
                  <p className="text-xs text-gray-500 mt-2">Mínimo de 20 caracteres. Seja realista!</p>
                </div>
                
                {/* URL da Foto */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    URL da Foto (opcional)
                  </label>
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={newReview.foto_url}
                      onChange={(e) => setNewReview({ ...newReview, foto_url: e.target.value })}
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="https://exemplo.com/foto-do-produto.jpg"
                    />
                    <button
                      type="button"
                      onClick={() => setNewReview({ ...newReview, foto_url: 'https://via.placeholder.com/600x400/4F46E5/FFFFFF?text=Foto+do+Produto' })}
                      className="px-4 py-3 border border-blue-600 text-blue-600 rounded-xl hover:bg-blue-50 transition-colors whitespace-nowrap"
                    >
                      Usar exemplo
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Use uma imagem do produto em uso</p>
                </div>
                
                {/* Pré-visualização toggle */}
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <Eye size={20} className="text-blue-600" />
                    <div>
                      <p className="font-medium">Pré-visualização</p>
                      <p className="text-sm text-gray-600">Veja como ficará na loja</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPreview(!showPreview)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      showPreview ? 'bg-blue-600' : 'bg-gray-300'
                    }`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      showPreview ? 'translate-x-6' : 'translate-x-1'
                    }`} />
                  </button>
                </div>
              </div>
              
              {/* Ações do modal */}
              <div className="flex justify-between gap-3 mt-8 pt-6 border-t">
                <button
                  onClick={() => setShowCreateModal(false)}
                  disabled={creating}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 disabled:opacity-50 transition-colors"
                >
                  Cancelar
                </button>
                
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowPreview(!showPreview)}
                    className="px-6 py-3 border-2 border-blue-600 text-blue-600 rounded-xl hover:bg-blue-50 transition-colors flex items-center gap-2"
                  >
                    <Eye size={18} />
                    {showPreview ? 'Ocultar' : 'Ver'} Prévia
                  </button>
                  <button
                    onClick={handleCreateReview}
                    disabled={creating}
                    className="px-8 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 transition-all shadow-lg flex items-center gap-2"
                  >
                    {creating ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                        Criando...
                      </>
                    ) : (
                      <>
                        <Plus size={20} />
                        Criar Avaliação
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}