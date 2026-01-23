// lib/api-clients.ts - API COMPLETA DE CLIENTES
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://192.168.1.102:3001/api";

/* =======================
   TOKEN HELPER
======================= */
function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token") || sessionStorage.getItem("token");
}

/* =======================
   FETCH WRAPPER
======================= */
async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  const token = getToken();

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    headers,
    ...options,
  });

  if (!response.ok) {
    let message = `Erro ${response.status}: ${response.statusText}`;
    try {
      const error = await response.json();
      message = error.message || error.error || message;
    } catch {}
    throw new Error(message);
  }

  return response.json();
}

/* =======================
   TIPOS DE DADOS
======================= */
export interface Cliente {
  id: string;
  nome: string;
  email: string;
  whatsapp: string;
  sexo: 'masculino' | 'feminino' | 'outro' | null;
  endereco: string | null;
  created_at: string;
  updated_at: string;
  
  // Estatísticas calculadas
  pedidos_count: number;
  total_gasto: number;
  pedidos_concluidos_count: number;
  pedidos_pendentes_count: number;
  valor_pendente: number;
  ultimo_pedido: string | null;
  carrinho?: {
    itens_count: number;
    total: number;
    itens?: any[];
  };
}

export interface PedidoCliente {
  id: string;
  status: string;
  total: number;
  subtotal: number;
  frete: number;
  metodo_pagamento: string;
  endereco_entrega: any;
  observacoes: string | null;
  created_at: string;
  updated_at: string;
}

export interface DetalhesCliente {
  cliente: Cliente;
  pedidos: {
    todos: PedidoCliente[];
    concluidos: PedidoCliente[];
    pendentes: PedidoCliente[];
    cancelados: PedidoCliente[];
  };
  estatisticas: {
    total_pedidos: number;
    pedidos_concluidos: number;
    pedidos_pendentes: number;
    pedidos_cancelados: number;
    total_gasto: number;
    valor_pendente: number;
    pedidos_por_status: Record<string, number>;
  };
  carrinho?: any;
}

export interface ClientesStats {
  total_clientes: number;
  total_pedidos: number;
  pedidos_concluidos: number;
  total_gasto_real: number;
  ticket_medio: number;
  clientes_com_pedido: number;
  novos_clientes_30dias: number;
}

/* =======================
   API DE CLIENTES (ADMIN)
======================= */
export const adminClientesAPI = {
  // GET - Listar todos os clientes com estatísticas
  getAll: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    sexo?: string;
    data_inicio?: string;
    data_fim?: string;
  }): Promise<{ 
    success: boolean; 
    clients: Cliente[]; 
    count: number;
    metadata?: any;
  }> => {
    const query = new URLSearchParams();
    if (params?.page) query.append("page", params.page.toString());
    if (params?.limit) query.append("limit", params.limit.toString());
    if (params?.search) query.append("q", params.search);
    if (params?.sexo) query.append("sexo", params.sexo);
    if (params?.data_inicio) query.append("data_inicio", params.data_inicio);
    if (params?.data_fim) query.append("data_fim", params.data_fim);
    
    return fetchAPI(`/clients${query.toString() ? `?${query.toString()}` : ""}`);
  },

  // GET - Buscar cliente por ID com todos os dados
  getById: async (id: string): Promise<DetalhesCliente> => {
    return fetchAPI(`/clients/${id}`);
  },

  // GET - Buscar cliente por email/whatsapp
  search: async (q: string): Promise<Cliente[]> => {
    const response = await fetchAPI(`/clients/search?q=${encodeURIComponent(q)}`);
    return response.data || response.clients || [];
  },

  // PUT - Atualizar cliente
  update: async (id: string, data: Partial<Cliente>): Promise<Cliente> => {
    return fetchAPI(`/clients/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  // DELETE - Remover cliente (soft delete)
  delete: async (id: string): Promise<{ success: boolean; message: string }> => {
    return fetchAPI(`/clients/${id}`, { method: "DELETE" });
  },

  // GET - Estatísticas gerais
  getStats: async (): Promise<ClientesStats> => {
    const response = await fetchAPI("/clients/stats");
    return response.stats || response.data;
  },

  // GET - Carrinho do cliente
  getCart: async (userId: string): Promise<any> => {
    return fetchAPI(`/cart/${userId}`);
  },

  // DELETE - Limpar carrinho do cliente
  clearCart: async (userId: string): Promise<{ success: boolean; message: string }> => {
    return fetchAPI(`/cart/${userId}/clear`, { method: "DELETE" });
  },

  // GET - Endereços do cliente
  getAddresses: async (userId: string): Promise<any[]> => {
    // Note: Esta rota atualmente retorna endereços do usuário logado
    // Se precisar de endereços de outros usuários, crie uma rota admin
    return fetchAPI(`/clients/addresses`);
  },
};

/* =======================
   API DE PEDIDOS (PARA INTEGRAÇÃO)
======================= */
export const ordersAPI = {
  // GET - Pedidos de um cliente específico
  getByClient: async (clientId: string, params?: {
    page?: number;
    limit?: number;
    status?: string;
  }): Promise<any> => {
    const query = new URLSearchParams();
    if (params?.page) query.append("page", params.page.toString());
    if (params?.limit) query.append("limit", params.limit.toString());
    if (params?.status) query.append("status", params.status);
    
    return fetchAPI(`/orders/client/${clientId}${query.toString() ? `?${query.toString()}` : ""}`);
  },
};

/* =======================
   UTILITÁRIOS
======================= */
export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
  }).format(value);
};

export const formatDate = (dateString: string | null, includeTime: boolean = false): string => {
  if (!dateString) return '-';
  try {
    const date = new Date(dateString);
    if (includeTime) {
      return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
    return date.toLocaleDateString('pt-BR');
  } catch {
    return dateString;
  }
};

export const formatDateRelative = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - date.getTime());
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return 'Hoje';
  if (diffDays === 1) return 'Ontem';
  if (diffDays < 7) return `${diffDays} dias atrás`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} semanas atrás`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} meses atrás`;
  return `${Math.floor(diffDays / 365)} anos atrás`;
};

export const formatSexo = (sexo: string | null): string => {
  if (!sexo) return 'Não informado';
  const map: Record<string, string> = {
    'masculino': 'Masculino',
    'feminino': 'Feminino',
    'outro': 'Outro',
  };
  return map[sexo] || sexo;
};

export const getClienteStatus = (cliente: Cliente): { 
  texto: string; 
  cor: 'default' | 'destructive' | 'outline' | 'secondary' | 'success' | 'warning'; 
  icon: string;
} => {
  const hoje = new Date();
  const cadastro = new Date(cliente.created_at);
  const diffDias = Math.floor((hoje.getTime() - cadastro.getTime()) / (1000 * 60 * 60 * 24));
  
  if (diffDias <= 7) {
    return { texto: 'Novo', cor: 'success', icon: '🆕' };
  }
  
  if (cliente.pedidos_count > 0) {
    if (cliente.total_gasto > 1000) {
      return { texto: 'VIP', cor: 'default', icon: '⭐' };
    }
    return { texto: 'Ativo', cor: 'default', icon: '✅' };
  }
  
  if (diffDias > 30) {
    return { texto: 'Inativo', cor: 'destructive', icon: '⏸️' };
  }
  
  return { texto: 'Potencial', cor: 'outline', icon: '👀' };
};

export const getStatusBadge = (status: string): { variant: any; label: string } => {
  const statusMap: Record<string, { variant: any; label: string }> = {
    'pendente': { variant: 'outline', label: 'Pendente' },
    'processando': { variant: 'secondary', label: 'Processando' },
    'enviado': { variant: 'default', label: 'Enviado' },
    'entregue': { variant: 'success', label: 'Entregue' },
    'cancelado': { variant: 'destructive', label: 'Cancelado' },
  };
  
  return statusMap[status] || { variant: 'outline', label: status };
};

export const calculateAge = (createdAt: string): string => {
  const now = new Date();
  const created = new Date(createdAt);
  const diffMs = now.getTime() - created.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffDays < 1) return 'Hoje';
  if (diffDays === 1) return '1 dia';
  if (diffDays < 7) return `${diffDays} dias`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} semana${Math.floor(diffDays / 7) > 1 ? 's' : ''}`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} mês${Math.floor(diffDays / 30) > 1 ? 'es' : ''}`;
  return `${Math.floor(diffDays / 365)} ano${Math.floor(diffDays / 365) > 1 ? 's' : ''}`;
};

// WhatsApp helper
export const openWhatsApp = (whatsapp: string, message?: string): void => {
  const formattedNumber = whatsapp.replace(/\D/g, '');
  const text = message ? encodeURIComponent(message) : encodeURIComponent('Olá! Vi que você é cliente nosso. Como posso ajudar?');
  window.open(`https://wa.me/${formattedNumber}?text=${text}`, '_blank');
};

export const formatWhatsApp = (whatsapp: string): string => {
  if (!whatsapp) return '-';
  const cleaned = whatsapp.replace(/\D/g, '');
  if (cleaned.length === 11) {
    return `(${cleaned.substring(0,2)}) ${cleaned.substring(2,7)}-${cleaned.substring(7)}`;
  }
  if (cleaned.length === 10) {
    return `(${cleaned.substring(0,2)}) ${cleaned.substring(2,6)}-${cleaned.substring(6)}`;
  }
  return whatsapp;
};

export default {
  adminClientesAPI,
  ordersAPI,
  formatCurrency,
  formatDate,
  formatDateRelative,
  formatSexo,
  getClienteStatus,
  getStatusBadge,
  calculateAge,
  openWhatsApp,
  formatWhatsApp,
};