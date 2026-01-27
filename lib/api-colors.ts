// lib/api-colors.ts
const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://192.168.1.107:3001/api";

function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token") || sessionStorage.getItem("token");
}

async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  const token = getToken();

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    headers,
    ...options,
  });

  const contentType = response.headers.get("content-type");
  const hasJSON = contentType?.includes("application/json");

  const data = hasJSON ? await response.json() : null;

  if (!response.ok) {
    throw new Error(data?.error || data?.message || `Erro ${response.status}`);
  }

  return data;
}

/* =======================
   CORES
======================= */
export const colorsAPI = {
  getAll: () => fetchAPI("/colors"),

  createColor: (data: { nome: string; hex_code: string; disponivel?: boolean }) =>
    fetchAPI("/colors", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id: string, data: { nome?: string; hex_code?: string; disponivel?: boolean }) =>
    fetchAPI(`/colors/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  deleteColor: (id: string) =>
    fetchAPI(`/colors/${id}`, {
      method: "DELETE",
    }),

  // 🔹 Vincula pelo nome
  linkToProduct: (produto_id: string, cor_nome: string) =>
    fetchAPI("/produto-cores", {
      method: "POST",
      body: JSON.stringify({ produto_id, nome: cor_nome }),
    }),

  // 🔹 Desvincula pelo nome
  unlinkFromProduct: (produto_id: string, cor_nome: string) =>
    fetchAPI("/produto-cores", {
      method: "DELETE",
      body: JSON.stringify({ produto_id, nome: cor_nome }),
    }),
};

export interface ProductColor {
  id: string;
  nome: string;
  hex_code: string;
}

export interface Color {
  id: string;
  nome: string;
  hex_code: string;
  disponivel: boolean;
  created_at: string;
}

export interface ProductColor {
  id: string;
  produto_id: string;
  cor_id: string;
  created_at: string;
}