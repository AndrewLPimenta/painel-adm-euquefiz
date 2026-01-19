const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://192.168.15.8:3001/api"


function getToken() {
  if (typeof window === "undefined") return null
  return localStorage.getItem("token") || sessionStorage.getItem("token")
}

// 🌐 Fetch wrapper com melhor tratamento de erro
async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  const token = getToken()

  const response = await fetch(`${API_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  })

  if (!response.ok) {
    try {
      const error = await response.json()
      throw new Error(error.message || error.error || `Erro ${response.status}: ${response.statusText}`)
    } catch {
      throw new Error(`Erro ${response.status}: ${response.statusText}`)
    }
  }

  return response.json()
}

/* =======================
   AUTH (ADMIN) - ATUALIZADO
======================= */
export const authAPI = {
  loginAdmin: (data: { email: string; password: string }) =>
    fetchAPI("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  logout: () => fetchAPI("/auth/logout", { method: "POST" }),
  getProfile: () => fetchAPI("/auth/profile"),
  verifyToken: () => fetchAPI("/auth/verify"), // 👈 Nova função para verificar token
}

/* =======================
   USERS (ADMIN) - ATUALIZADO COM PROFILE
======================= */
export const usersAPI = {
  // 👤 Perfil do próprio usuário
  getMyProfile: () => fetchAPI("/users/profile"), // 👈 NOVA ROTA
  
  // 👑 Admin functions
  getAll: () => fetchAPI("/users"),
  getById: (id: string) => fetchAPI(`/users/${id}`),
  create: (data: {
    nome: string;
    email: string;
    password: string;
    role?: "admin" | "staff" | "viewer";
  }) =>
    fetchAPI("/users", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id: string, data: {
    nome?: string;
    email?: string;
    password?: string;
    role?: "admin" | "staff" | "viewer";
  }) =>
    fetchAPI(`/users/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    fetchAPI(`/users/${id}`, {
      method: "DELETE",
    }),
  
  // 🔧 Funções auxiliares
  updateMyProfile: (data: {
    nome?: string;
    email?: string;
    password?: string;
  }) =>
    fetchAPI("/users/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    }),
}

/* =======================
   PRODUCTS (ADMIN + PUBLIC) - ATUALIZADO!
======================= */
export const productsAPI = {
  // Público
  getAll: () => fetchAPI("/products"),
  getById: (id: string) => fetchAPI(`/products/${id}`),
  getBySlug: (slug: string) => fetchAPI(`/products/slug/${slug}`),
  getByCategory: (categoryId: string) => fetchAPI(`/products/category/${categoryId}`),
  
  // Admin - ATUALIZADO PARA ACEITAR URLs DIRETAS
  create: (data: {
    nome: string;
    descricao?: string;
    descricao_detalhada?: string;
    preco: number;
    preco_original?: number;
    categoria_id: string;
    status?: string;
    cores?: string[];
    midias?: Array<{
      tipo: 'imagem' | 'video';
      url: string;
      thumbnail?: string;
    }>;
  }) =>
    fetchAPI("/products", {
      method: "POST",
      body: JSON.stringify(data),
    }),
    
  update: (id: string, data: any) =>
    fetchAPI(`/products/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
    
  delete: (id: string) =>
    fetchAPI(`/products/${id}`, {
      method: "DELETE",
    }),
  
  // Gerenciamento de cores do produto
  getProductColors: (productId: string) => 
    fetchAPI(`/products/${productId}/colors`),
    
  addProductColor: (productId: string, data: { nome: string }) =>
    fetchAPI(`/products/${productId}/colors`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
    
  deleteProductColor: (productId: string, colorId: string) =>
    fetchAPI(`/products/${productId}/colors/${colorId}`, {
      method: "DELETE",
    }),
    
  // Gerenciamento de mídias do produto
  getProductMedias: (productId: string) => 
    fetchAPI(`/products/${productId}/medias`),
    
  addProductMedia: (productId: string, data: { 
    tipo: string; 
    url: string; 
    thumbnail?: string 
  }) =>
    fetchAPI(`/products/${productId}/medias`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
    
  deleteProductMedia: (productId: string, mediaId: string) =>
    fetchAPI(`/products/${productId}/medias/${mediaId}`, {
      method: "DELETE",
    }),
    
  // Busca e filtros
  searchProducts: (query: string) => fetchAPI(`/products/search?q=${encodeURIComponent(query)}`),
  getFeatured: () => fetchAPI("/products/featured"),
}

/* =======================
   CATEGORIES (ADMIN + PÚBLICO)
======================= */
export const categoriesAPI = {
  getAll: () => fetchAPI("/categories"),
  getById: (id: string) => fetchAPI(`/categories/${id}`),
  getBySlug: (slug: string) => fetchAPI(`/categories/slug/${slug}`),
  create: (data: { nome: string; slug: string; ativa?: boolean }) =>
    fetchAPI("/categories", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id: string, data: { nome: string; slug: string; ativa?: boolean }) =>
    fetchAPI(`/categories/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  delete: (id: string) => 
    fetchAPI(`/categories/${id}`, {
      method: "DELETE",
    }),
  toggleStatus: (id: string, ativa: boolean) =>
    fetchAPI(`/categories/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ ativa }),
    }),
}

/* =======================
   ORDERS (ADMIN)
======================= */
export const ordersAPI = {
  getAll: () => fetchAPI("/orders"),
  getById: (id: string) => fetchAPI(`/orders/${id}`),
  getByUser: (userId: string) => fetchAPI(`/orders/user/${userId}`),
  create: (data: any) =>
    fetchAPI("/orders", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id: string, data: any) =>
    fetchAPI(`/orders/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  updateStatus: (id: string, status: string) =>
    fetchAPI(`/orders/${id}/status`, { 
      method: "PATCH", 
      body: JSON.stringify({ status }) 
    }),
  delete: (id: string) =>
    fetchAPI(`/orders/${id}`, { method: "DELETE" }),
    
  // Itens do pedido
  getOrderItems: (orderId: string) => fetchAPI(`/orders/${orderId}/items`),
  addOrderItem: (orderId: string, data: any) =>
    fetchAPI(`/orders/${orderId}/items`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
}

/* =======================
   CART (CLIENTE)
======================= */
export const cartAPI = {
  getCart: (userId: string) => fetchAPI(`/cart/${userId}`),
  addToCart: (data: { 
    user_id: string; 
    produto_id: string; 
    quantidade: number 
  }) =>
    fetchAPI("/cart", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateCartItem: (cartItemId: string, data: { quantidade: number }) =>
    fetchAPI(`/cart/${cartItemId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  removeFromCart: (cartItemId: string) =>
    fetchAPI(`/cart/${cartItemId}`, {
      method: "DELETE",
    }),
  clearCart: (userId: string) =>
    fetchAPI(`/cart/${userId}/clear`, {
      method: "DELETE",
    }),
}

/* =======================
   ANALYTICS (ADMIN + PÚBLICO)
======================= */
export const analyticsAPI = {
  // Dashboard admin
  getDashboard: () => fetchAPI("/analytics/dashboard"),
  getSales: () => fetchAPI("/analytics/sales"), // ⚠️ Antiga getAnalytics
  getTraffic: () => fetchAPI("/analytics/traffic"),
  getTopProducts: () => fetchAPI("/analytics/top-products"),
  getCategories: () => fetchAPI("/analytics/categories"),
  getTopSelling: () => fetchAPI("/analytics/top-selling"), // Nova
  getRevenue: (startDate?: string, endDate?: string) => {
    const params = new URLSearchParams()
    if (startDate) params.append("startDate", startDate)
    if (endDate) params.append("endDate", endDate)
    return fetchAPI(`/analytics/revenue?${params.toString()}`)
  },
  
  // Tracking de eventos
  trackEvent: (data: {
    user_id?: string
    evento: "click" | "view" | "add_to_cart" | "purchase" | "abandon_cart"
    produto_id?: string
    page?: string
    metadata?: any
  }) =>
    fetchAPI("/analytics/event", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // ⚡ Função combinada para dashboard (opcional)
  getAnalytics: async (params?: { startDate?: string; endDate?: string }) => {
    const [dashboard, sales, traffic, topProducts] = await Promise.all([
      analyticsAPI.getDashboard(),
      analyticsAPI.getSales(), // ⚠️ Mudou de getAnalytics para getSales
      analyticsAPI.getTraffic(),
      analyticsAPI.getTopProducts(),
    ])
    return { 
      dashboard, 
      sales: sales.data || sales, 
      traffic: traffic.data || traffic, 
      topProducts: topProducts.data || topProducts 
    }
  },
}

/* =======================
   CLIENTES (ADMIN + AUTENTICAÇÃO)
======================= */
export const clientesAPI = {
  // Admin
  getAll: () => fetchAPI("/clientes"),
  getById: (id: string) => fetchAPI(`/clientes/${id}`),
  update: (id: string, data: any) =>
    fetchAPI(`/clientes/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    fetchAPI(`/clientes/${id}`, {
      method: "DELETE",
    }),
    
  // Autenticação cliente
  register: (data: {
    nome: string;
    email: string;
    senha: string;
    sexo?: string;
    whatsapp?: string;
    endereco?: string;
  }) =>
    fetchAPI("/clientes/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  login: (data: { email: string; password: string }) =>
    fetchAPI("/clientes/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  getProfile: () => fetchAPI("/clientes/profile"),
  updateProfile: (data: any) =>
    fetchAPI("/clientes/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    }),
}

/* =======================
   UPLOAD (ADMIN) - AGORA OPCIONAL
======================= */
export const uploadAPI = {
  // Função de upload OPCIONAL - mantenha se quiser oferecer ambas opções
  uploadImage: async (formData: FormData) => {
    const token = getToken();
    const url = `${API_URL}/upload`;
    
    console.log('📤 Upload opcional (use URLs diretas se possível)');
    
    try {
      const response = await fetch(url, {
        method: "POST",
        body: formData,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Erro no upload:', errorText);
        throw new Error(`Upload falhou: ${response.status}`);
      }

      const result = await response.json();
      console.log('✅ Upload concluído:', result);
      return result;
      
    } catch (error: any) {
      console.error('❌ Erro no upload:', error);
      throw new Error('Erro ao fazer upload. Use URLs diretas como alternativa.');
    }
  },
    
  deleteImage: (url: string) =>
    fetchAPI("/upload", {
      method: "DELETE",
      body: JSON.stringify({ url }),
    }),
};

/* =======================
   NOVO: MEDIA HELPER (para URLs diretas)
======================= */
export const mediaHelper = {
  // Valida se uma URL é válida para imagens
  isValidImageUrl: (url: string): boolean => {
    if (!url || typeof url !== 'string') return false;
    
    // Verifica se é uma URL válida
    try {
      new URL(url);
    } catch {
      return false;
    }
    
    // Extensões de imagem suportadas
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'];
    const lowerUrl = url.toLowerCase();
    
    return imageExtensions.some(ext => lowerUrl.includes(ext));
  },
  
  // Valida se uma URL é válida para vídeos
  isValidVideoUrl: (url: string): boolean => {
    if (!url || typeof url !== 'string') return false;
    
    // Verifica se é uma URL válida
    try {
      new URL(url);
    } catch {
      return false;
    }
    
    // Extensões de vídeo suportadas
    const videoExtensions = ['.mp4', '.webm', '.mov', '.avi', '.mkv'];
    const lowerUrl = url.toLowerCase();
    
    return videoExtensions.some(ext => lowerUrl.includes(ext));
  },
  
  // Detecta automaticamente o tipo de mídia baseado na URL
  detectMediaType: (url: string): 'imagem' | 'video' => {
    if (mediaHelper.isValidVideoUrl(url)) return 'video';
    return 'imagem'; // Assume imagem por padrão
  },
  
  // Cria objeto de mídia formatado para a API
  createMediaObject: (url: string, tipo?: 'imagem' | 'video'): {
    tipo: 'imagem' | 'video';
    url: string;
    thumbnail?: string;
  } => {
    const mediaType = tipo || mediaHelper.detectMediaType(url);
    
    return {
      tipo: mediaType,
      url: url.trim(),
      thumbnail: mediaType === 'imagem' ? url.trim() : undefined
    };
  }
};

/* =======================
   EXPORT ALL APIs
======================= */
export default {
  authAPI,
  usersAPI,
  productsAPI,
  categoriesAPI,
  ordersAPI,
  cartAPI,
  analyticsAPI,
  clientesAPI,
  uploadAPI,
  mediaHelper,
};