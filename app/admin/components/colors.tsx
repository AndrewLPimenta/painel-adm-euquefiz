"use client";

import { useState, useEffect } from "react";
// import { useRouter } from "next/navigation";
import Link from "next/link";
import { colorsAPI, Color } from "@/lib/api-colors";
import {
  Plus,
  Palette,
  Edit,
  Trash2,
  Check,
  X,
  Search,
  Package,
  Eye,
  Filter
} from "lucide-react";

export default function ColorsManagementPage() {
//   const router = useRouter();
  const [colors, setColors] = useState<Color[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState<Color | null>(null);
  const [newColor, setNewColor] = useState({
    nome: "",
    hex_code: "#000000",
  });
  const [saving, setSaving] = useState(false);

  // Cores padrão sugeridas
  const defaultColors = [
    { nome: "Vermelho", hex_code: "#FF0000" },
    { nome: "Azul", hex_code: "#0000FF" },
    { nome: "Verde", hex_code: "#00FF00" },
    { nome: "Amarelo", hex_code: "#FFFF00" },
    { nome: "Preto", hex_code: "#000000" },
    { nome: "Branco", hex_code: "#FFFFFF" },
    { nome: "Cinza", hex_code: "#808080" },
    { nome: "Rosa", hex_code: "#FFC0CB" },
    { nome: "Roxo", hex_code: "#800080" },
    { nome: "Laranja", hex_code: "#FFA500" },
    { nome: "Marrom", hex_code: "#A52A2A" },
    { nome: "Bege", hex_code: "#F5F5DC" },
  ];

  useEffect(() => {
    loadColors();
  }, []);

  const loadColors = async () => {
    try {
      setLoading(true);
      const response = await colorsAPI.getAll();
      setColors(response || []);
    } catch (error) {
      console.error("Erro ao carregar cores:", error);
      alert("Erro ao carregar cores");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateColor = async () => {
    if (!newColor.nome.trim()) {
      alert("Nome da cor é obrigatório");
      return;
    }

    try {
      setSaving(true);
      await colorsAPI.createColor({
        nome: newColor.nome.trim(),
        hex_code: newColor.hex_code,
        disponivel: true,
      });

      alert("Cor criada com sucesso!");
      setShowCreateModal(false);
      setNewColor({ nome: "", hex_code: "#000000" });
      loadColors();
    } catch (error: any) {
      console.error("Erro ao criar cor:", error);
      alert(error.message || "Erro ao criar cor");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateColor = async () => {
    if (!showEditModal) return;

    try {
      setSaving(true);
      await colorsAPI.update(showEditModal.id, {
        nome: showEditModal.nome,
        hex_code: showEditModal.hex_code,
      });

      alert("Cor atualizada com sucesso!");
      setShowEditModal(null);
      loadColors();
    } catch (error: any) {
      console.error("Erro ao atualizar cor:", error);
      alert(error.message || "Erro ao atualizar cor");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteColor = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir esta cor?")) return;

    try {
try {
  await colorsAPI.unlinkFromProduct(productId, id);
  alert("Cor excluída com sucesso!");
  loadColors();
} catch (error: any) {
  console.error("Erro ao excluir cor:", error);
  alert(error.message || "Erro ao excluir cor");
}

  };

  const handleAddDefaultColor = async (color: { nome: string; hex_code: string }) => {
    try {
      setSaving(true);
      await colorsAPI.createColor({
        nome: color.nome,
        hex_code: color.hex_code,
        disponivel: true,
      });

      alert(`Cor "${color.nome}" adicionada com sucesso!`);
      loadColors();
    } catch (error: any) {
      console.error("Erro ao adicionar cor padrão:", error);
      alert(error.message || "Erro ao adicionar cor");
    } finally {
      setSaving(false);
    }
  };

  // Filtrar cores
  const filteredColors = colors.filter(color =>
    color.nome.toLowerCase().includes(search.toLowerCase()) ||
    color.hex_code?.toLowerCase().includes(search.toLowerCase())
  );

  // Filtrar cores padrão não adicionadas
  const availableDefaultColors = defaultColors.filter(defaultColor =>
    !colors.some(c => c.nome.toLowerCase() === defaultColor.nome.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/admin"
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <Palette size={24} />
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Gerenciar Cores</h1>
              <p className="text-gray-600">
                Adicione, edite ou remova cores disponíveis para os produtos
              </p>
            </div>
          </div>
          
          <div className="flex gap-3">
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg flex items-center gap-2 hover:bg-blue-700"
            >
              <Plus size={20} />
              Nova Cor
            </button>
          </div>
        </div>
      </div>

      {/* Busca */}
      <div className="mb-6 bg-white rounded-xl shadow border p-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Buscar cores por nome ou código hexadecimal..."
            className="w-full pl-10 pr-3 py-2 border rounded-lg"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="mt-4 text-sm text-gray-600">
          <p>Encontradas: {filteredColors.length} cores</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Lista de cores */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow border overflow-hidden">
            {loading ? (
              <div className="p-8 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-4 text-gray-600">Carregando cores...</p>
              </div>
            ) : filteredColors.length === 0 ? (
              <div className="p-8 text-center">
                <Palette size={48} className="mx-auto text-gray-400" />
                <h3 className="mt-4 text-lg font-medium">Nenhuma cor encontrada</h3>
                <p className="text-gray-600 mt-2">
                  {search ? "Tente uma busca diferente" : "Comece criando sua primeira cor"}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Cor
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Nome
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Código
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Ações
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredColors.map((color) => (
                      <tr key={color.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div
                            className="w-8 h-8 rounded-full border"
                            style={{ backgroundColor: color.hex_code || '#000000' }}
                          />
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900">{color.nome}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-600 font-mono">
                            {color.hex_code || "Não definido"}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            color.disponivel
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}>
                            {color.disponivel ? "Disponível" : "Indisponível"}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setShowEditModal(color)}
                              className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                              title="Editar"
                            >
                              <Edit size={18} />
                            </button>
                            <button
                              onClick={() => handleDeleteColor(color.id)}
                              className="p-1 text-red-600 hover:bg-red-50 rounded"
                              title="Excluir"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar - Cores padrão sugeridas */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow border p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Package size={20} />
              Cores Padrão
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              Adicione cores padrão com um clique
            </p>
            
            <div className="space-y-3">
              {availableDefaultColors.length === 0 ? (
                <p className="text-gray-500 text-center py-4">
                  Todas as cores padrão já foram adicionadas
                </p>
              ) : (
                availableDefaultColors.map((color) => (
                  <div
                    key={color.nome}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-6 h-6 rounded-full border"
                        style={{ backgroundColor: color.hex_code }}
                      />
                      <div>
                        <div className="font-medium">{color.nome}</div>
                        <div className="text-xs text-gray-500 font-mono">
                          {color.hex_code}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleAddDefaultColor(color)}
                      disabled={saving}
                      className="px-3 py-1 bg-green-100 text-green-700 rounded text-sm hover:bg-green-200 disabled:opacity-50"
                    >
                      Adicionar
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Estatísticas */}
          <div className="bg-white rounded-xl shadow border p-6">
            <h2 className="text-lg font-semibold mb-4">Estatísticas</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Total de Cores</span>
                <span className="font-medium">{colors.length}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-600">Disponíveis</span>
                <span className="font-medium">
                  {colors.filter(c => c.disponivel).length}
                </span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-600">Indisponíveis</span>
                <span className="font-medium">
                  {colors.filter(c => !c.disponivel).length}
                </span>
              </div>
            </div>
          </div>

          {/* Dicas */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
            <h3 className="font-semibold text-blue-800 mb-3">💡 Dicas</h3>
            <ul className="space-y-2 text-sm text-blue-700">
              <li>• Use cores padrão para consistência</li>
              <li>• Mantenha os nomes das cores simples e descritivos</li>
              <li>• Adicione código hexadecimal para precisão</li>
              <li>• Desative cores que não serão mais usadas</li>
              <li>• Uma cor pode ser usada em múltiplos produtos</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Modal criar cor */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-lg max-w-md w-full">
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-4">Nova Cor</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nome da Cor *
                  </label>
                  <input
                    type="text"
                    value={newColor.nome}
                    onChange={(e) => setNewColor({ ...newColor, nome: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                    placeholder="Ex: Vermelho Cereja"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Código Hexadecimal
                  </label>
                  <div className="flex gap-3">
                    <input
                      type="color"
                      value={newColor.hex_code}
                      onChange={(e) => setNewColor({ ...newColor, hex_code: e.target.value })}
                      className="w-12 h-12 rounded-lg cursor-pointer"
                    />
                    <input
                      type="text"
                      value={newColor.hex_code}
                      onChange={(e) => setNewColor({ ...newColor, hex_code: e.target.value })}
                      className="flex-1 px-3 py-2 border rounded-lg font-mono"
                      placeholder="#FF0000"
                    />
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() => setShowCreateModal(false)}
                  disabled={saving}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleCreateColor}
                  disabled={saving || !newColor.nome.trim()}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? "Criando..." : "Criar Cor"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal editar cor */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-lg max-w-md w-full">
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-4">Editar Cor</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nome da Cor *
                  </label>
                  <input
                    type="text"
                    value={showEditModal.nome}
                    onChange={(e) => setShowEditModal({ 
                      ...showEditModal, 
                      nome: e.target.value 
                    })}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Código Hexadecimal
                  </label>
                  <div className="flex gap-3">
                    <input
                      type="color"
                      value={showEditModal.hex_code || "#000000"}
                      onChange={(e) => setShowEditModal({ 
                        ...showEditModal, 
                        hex_code: e.target.value 
                      })}
                      className="w-12 h-12 rounded-lg cursor-pointer"
                    />
                    <input
                      type="text"
                      value={showEditModal.hex_code || ""}
                      onChange={(e) => setShowEditModal({ 
                        ...showEditModal, 
                        hex_code: e.target.value 
                      })}
                      className="flex-1 px-3 py-2 border rounded-lg font-mono"
                      placeholder="#FF0000"
                    />
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() => setShowEditModal(null)}
                  disabled={saving}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleUpdateColor}
                  disabled={saving || !showEditModal.nome.trim()}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? "Salvando..." : "Salvar Alterações"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}