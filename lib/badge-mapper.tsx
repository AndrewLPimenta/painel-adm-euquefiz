
export const getStatusBadgeVariant = (status: string): 
  'default' | 'secondary' | 'destructive' | 'outline' => {
  
  if (!status) return 'outline'
  
  const statusLower = status.toLowerCase().trim()
  
  switch(statusLower) {
    case 'pendente':
    case 'pending':
    case 'aguardando':
      return 'secondary'
    
    case 'pago':
    case 'paid':
    case 'enviado':
    case 'shipped':
    case 'entregue': 
    case 'delivered':
    case 'processando':
    case 'processing':
    case 'ativo':
    case 'active':
    case 'concluido':
    case 'completed':
      return 'default'
    
    case 'cancelado':
    case 'cancelled':
    case 'canceled':
    case 'inativo':
    case 'inactive':
    case 'erro':
    case 'error':
    case 'falha':
    case 'failed':
      return 'destructive'
    
    case 'rascunho':
    case 'draft':
    case 'aguardando_pagamento':
      return 'outline'
    
    default:
      return 'default'
  }
}

// Função específica para status de cliente
export const getClienteBadgeVariant = (cliente: any): 
  'default' | 'secondary' | 'destructive' | 'outline'  => {
  
  if (!cliente) return 'outline'
  
  const hoje = new Date()
  const cadastro = new Date(cliente.created_at)
  const diffDias = Math.floor((hoje.getTime() - cadastro.getTime()) / (1000 * 60 * 60 * 24))
  
  if (cliente.pedidos_count && cliente.pedidos_count > 0) {
    return 'default?lk' // Cliente ativo (fez pedidos)
  } else if (diffDias > 30) {
    return 'destructive' // Inativo (mais de 30 dias sem pedido)
  } else if (diffDias > 7) {
    return 'secondary' // Novo (entre 8 e 30 dias)
  } else {
    return 'default' // Recente (menos de 7 dias)
  }
}

export const getClienteStatusText = (cliente: any): string => {
  if (!cliente) return 'Desconhecido'
  
  const hoje = new Date()
  const cadastro = new Date(cliente.created_at)
  const diffDias = Math.floor((hoje.getTime() - cadastro.getTime()) / (1000 * 60 * 60 * 24))
  
  if (cliente.pedidos_count && cliente.pedidos_count > 0) {
    return 'Ativo'
  } else if (diffDias > 30) {
    return 'Inativo'
  } else if (diffDias > 7) {
    return 'Novo'
  } else {
    return 'Recente'
  }
}

// Função para status de estoque
export const getStockBadgeVariant = (estoque: number): 
  'default' | 'secondary' | 'destructive' | 'outline' | 'success' => {
  
  if (estoque <= 0) {
    return 'destructive' // Esgotado
  } else if (estoque <= 10) {
    return 'secondary' // Baixo
  } else {
    return 'success' // Normal
  }
}

export const getStockStatusText = (estoque: number): string => {
  if (estoque <= 0) {
    return 'Esgotado'
  } else if (estoque <= 10) {
    return `Baixo (${estoque})`
  } else {
    return `Normal (${estoque})`
  }
}


