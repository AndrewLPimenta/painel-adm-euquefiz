"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  productsAPI,
  sizesAPI,
  reviewsAPI,
  Product,
  ProductSize,
  Review,
} from "@/lib/api--products";
import { colorsAPI, Color } from "@/lib/api-colors";

type Tab = "info" | "cores" | "tamanhos" | "avaliacoes";

export default function () {
  const { id } = useParams<{ id: string }>();

  const [product, setProduct] = useState<Product | null>(null);
  const [colors, setColors] = useState<Color[]>([]);
  const [allColors, setAllColors] = useState<Color[]>([]);
  const [sizes, setSizes] = useState<ProductSize[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [tab, setTab] = useState<Tab>("info");
  const [loading, setLoading] = useState(true);

  /* =======================
     LOAD DATA
  ======================= */
  useEffect(() => {
    if (!id) return;

    async function load() {
      setLoading(true);

      const productRes = await productsAPI.getComplete(id);
      setProduct(productRes.data);

      const colorsRes = await colorsAPI.getByProduct(id);
      setColors(colorsRes.data || []);

      const allColorsRes = await colorsAPI.getAll();
      setAllColors(allColorsRes.data || []);

      const sizesRes = await sizesAPI.getByProduct(id);
      setSizes(sizesRes.data || []);

      const reviewsRes = await reviewsAPI.getByProduct(id);
      setReviews(reviewsRes.data || []);

      setLoading(false);
    }

    load();
  }, [id]);

  /* =======================
     UPDATE PRODUCT
  ======================= */
  async function handleUpdateProduct() {
    if (!product) return;

    await productsAPI.update(product.id, {
      nome: product.nome,
      descricao: product.descricao,
      descricao_detalhada: product.descricao_detalhada,
      preco: product.preco,
      status: product.status,
      ativo: product.ativo,
    });

    alert("Produto atualizado");
  }

  /* =======================
     COLORS
  ======================= */
  async function addColor(colorId: string) {
    await colorsAPI.addToProduct(product!.id, colorId);
    location.reload();
  }

  async function removeColor(colorId: string) {
    await colorsAPI.delete(colorId, product!.id);
    location.reload();
  }

  /* =======================
     SIZES
  ======================= */
  async function addSize() {
    const nome = prompt("Nome do tamanho (ex: P, M, 42)");
    if (!nome) return;

    await sizesAPI.add(product!.id, { nome, estoque: 0 });
    location.reload();
  }

  async function deleteSize(sizeId: string) {
    if (!confirm("Excluir tamanho?")) return;
    await sizesAPI.delete(sizeId);
    location.reload();
  }

  /* =======================
     RENDER
  ======================= */
  if (loading || !product) {
    return <div className="p-6">Carregando...</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">
        Produto: {product.nome}
      </h1>

      {/* TABS */}
      <div className="flex gap-4 border-b pb-2">
        {["info", "cores", "tamanhos", "avaliacoes"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t as Tab)}
            className={`px-3 py-1 ${
              tab === t ? "border-b-2 border-blue-600 font-bold" : ""
            }`}
          >
            {t.toUpperCase()}
          </button>
        ))}
      </div>

      {/* ================= INFO ================= */}
      {tab === "info" && (
        <div className="space-y-4 max-w-xl">
          <input
            className="w-full border p-2"
            value={product.nome}
            onChange={(e) =>
              setProduct({ ...product, nome: e.target.value })
            }
            placeholder="Nome"
          />

          <textarea
            className="w-full border p-2"
            value={product.descricao || ""}
            onChange={(e) =>
              setProduct({ ...product, descricao: e.target.value })
            }
            placeholder="Descrição"
          />

          <textarea
            className="w-full border p-2"
            value={product.descricao_detalhada || ""}
            onChange={(e) =>
              setProduct({ ...product, descricao_detalhada: e.target.value })
            }
            placeholder="Descrição detalhada"
          />

          <input
            type="number"
            className="w-full border p-2"
            value={product.preco}
            onChange={(e) =>
              setProduct({ ...product, preco: Number(e.target.value) })
            }
            placeholder="Preço"
          />

          <button
            onClick={handleUpdateProduct}
            className="px-4 py-2 bg-blue-600 text-white rounded"
          >
            Salvar
          </button>
        </div>
      )}

      {/* ================= CORES ================= */}
      {tab === "cores" && (
        <div className="space-y-4">
          <h2 className="font-bold">Cores do produto</h2>

          {colors.map((c) => (
            <div key={c.id} className="flex justify-between">
              <span>{c.nome}</span>
              <button
                onClick={() => removeColor(c.id)}
                className="text-red-600"
              >
                remover
              </button>
            </div>
          ))}

          <h3 className="font-bold mt-4">Adicionar cor</h3>
          {allColors.map((c) => (
            <button
              key={c.id}
              onClick={() => addColor(c.id)}
              className="mr-2 px-2 py-1 border"
            >
              {c.nome}
            </button>
          ))}
        </div>
      )}

      {/* ================= TAMANHOS ================= */}
      {tab === "tamanhos" && (
        <div className="space-y-4">
          <button
            onClick={addSize}
            className="px-3 py-1 bg-green-600 text-white"
          >
            + Novo tamanho
          </button>

          {sizes.map((s) => (
            <div key={s.id} className="flex justify-between">
              <span>
                {s.nome} — estoque: {s.estoque}
              </span>
              <button
                onClick={() => deleteSize(s.id)}
                className="text-red-600"
              >
                excluir
              </button>
            </div>
          ))}
        </div>
      )}

      {/* ================= AVALIAÇÕES ================= */}
      {tab === "avaliacoes" && (
        <div className="space-y-4">
          {reviews.map((r) => (
            <div key={r.id} className="border p-3">
              <strong>{r.nome_avaliador}</strong>
              <p>{r.comentario}</p>
              <small>Status: {r.status}</small>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

