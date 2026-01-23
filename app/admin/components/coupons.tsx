"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/context/auth-context"
import {
    couponsAPI,
    formatCurrency,
    formatDate,
    getCouponStatus,
    getCouponDisplayValue,
    getMinOrderDisplay,
    getUsageDisplay,
    getExpiryDisplay,
    formatDateInput,
    isCouponValid,
    calculateTotalDiscount
} from "@/lib/api-coupons"
import { Plus, Search, Filter, Edit, Trash2, Copy, Check, X } from "lucide-react"

export default function Coupons() {
    const { isUserAdmin } = useAuth()
    const [coupons, setCoupons] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [searchQuery, setSearchQuery] = useState("")
    const [filterActive, setFilterActive] = useState<string>("all")

    // Formulário
    const [showForm, setShowForm] = useState(false)
    const [editingCoupon, setEditingCoupon] = useState<any>(null)
    const [formData, setFormData] = useState({
        code: "",
        discount_type: "percentage" as "percentage" | "fixed",
        discount_value: 10,
        min_order_value: "",
        max_uses: "",
        expires_at: "",
        active: true
    })

    useEffect(() => {
        if (isUserAdmin) {
            loadCoupons()
        } else {
            setError("Acesso negado. Apenas administradores.")
            setLoading(false)
        }
    }, [isUserAdmin, filterActive])

    const loadCoupons = async () => {
        try {
            setLoading(true)
            setError(null)

            const filters: any = {}
            if (filterActive === "active") filters.active = "true"
            if (filterActive === "inactive") filters.active = "false"

            const couponsData = await couponsAPI.getAll(filters)
            setCoupons(couponsData)
        } catch (err: any) {
            console.error("Erro ao carregar cupons:", err)
            setError(err.message || "Erro ao carregar cupons")
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const data = {
                ...formData,
                discount_value: parseFloat(formData.discount_value.toString()),
                min_order_value: formData.min_order_value ? parseFloat(formData.min_order_value) : null,
                max_uses: formData.max_uses ? parseInt(formData.max_uses) : null,
                expires_at: formData.expires_at || null,
                active: formData.active
            }

            if (editingCoupon) {
                await couponsAPI.update(editingCoupon.id, data)
            } else {
                await couponsAPI.create(data)
            }

            resetForm()
            loadCoupons()
        } catch (err: any) {
            console.error("Erro ao salvar cupom:", err)
            alert(err.message || "Erro ao salvar cupom")
        }
    }

    const handleEdit = (coupon: any) => {
        setEditingCoupon(coupon)
        setFormData({
            code: coupon.code,
            discount_type: coupon.discount_type,
            discount_value: coupon.discount_value,
            min_order_value: coupon.min_order_value?.toString() || "",
            max_uses: coupon.max_uses?.toString() || "",
            expires_at: formatDateInput(coupon.expires_at),
            active: coupon.active
        })
        setShowForm(true)
    }

    const handleDelete = async (id: string) => {
        if (!confirm("Tem certeza que deseja excluir este cupom?")) return

        try {
            await couponsAPI.delete(id)
            loadCoupons()
        } catch (err) {
            console.error("Erro ao excluir cupom:", err)
        }
    }

    const handleCopyCode = (code: string) => {
        navigator.clipboard.writeText(code)
        alert(`Código ${code} copiado!`)
    }

    const resetForm = () => {
        setShowForm(false)
        setEditingCoupon(null)
        setFormData({
            code: "",
            discount_type: "percentage",
            discount_value: 10,
            min_order_value: "",
            max_uses: "",
            expires_at: "",
            active: true
        })
    }

    const filteredCoupons = coupons.filter(coupon => {
        if (!searchQuery) return true

        const searchLower = searchQuery.toLowerCase()
        return (
            coupon.code.toLowerCase().includes(searchLower) ||
            coupon.discount_type.toLowerCase().includes(searchLower)
        )
    })

    if (!isUserAdmin) {
        return (
            <div className="p-6">
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                    <p className="font-bold">Acesso negado</p>
                    <p>Apenas administradores podem acessar esta página.</p>
                </div>
            </div>
        )
    }

    return (
        <div className="p-6">
            <div className="mb-8 flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-900">Gerenciar Cupons</h1>
                    <p className="text-600 mt-2">Crie e gerencie cupons de desconto</p>
                </div>
                <button
                    onClick={() => setShowForm(true)}
                    className="bg-blue-600 text px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
                >
                    <Plus size={20} />
                    Novo Cupom
                </button>
            </div>

            {/* Filtros e Busca */}
            <div className="mb-6 bg-background p-4 rounded-lg shadow">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-400" size={20} />
                            <input
                                type="text"
                                placeholder="Buscar por código..."
                                className="w-full pl-10 pr-4 py-2 border rounded-lg"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <select
                            className="border rounded-lg px-4 py-2"
                            value={filterActive}
                            onChange={(e) => setFilterActive(e.target.value)}
                        >
                            <option value="all">Todos</option>
                            <option value="active">Ativos</option>
                            <option value="inactive">Inativos</option>
                        </select>

                        <button
                            onClick={loadCoupons}
                            className="bg-background text px-4 py-2 rounded-lg hover:bg-background-700 flex items-center gap-2"
                        >
                            <Filter size={20} />
                            Filtrar
                        </button>
                    </div>
                </div>
            </div>

            {/* Formulário */}
            {showForm && (
                <div className="mb-6 bg-background p-6 rounded-lg shadow">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-bold">
                            {editingCoupon ? "Editar Cupom" : "Novo Cupom"}
                        </h2>
                        <button
                            onClick={resetForm}
                            className="text-500 hover:text-700"
                        >
                            <X size={24} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-700 mb-1">
                                    Código *
                                </label>
                                <input
                                    type="text"
                                    required
                                    className="w-full border rounded-lg px-3 py-2"
                                    value={formData.code}
                                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                                    placeholder="EX: DESCONTO10"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-700 mb-1">
                                    Tipo de Desconto *
                                </label>
                                <select
                                    className="w-full border rounded-lg px-3 py-2"
                                    value={formData.discount_type}
                                    onChange={(e) => setFormData({ ...formData, discount_type: e.target.value as any })}
                                >
                                    <option value="percentage">Porcentagem</option>
                                    <option value="fixed">Valor Fixo</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-700 mb-1">
                                    Valor do Desconto *
                                </label>
                                <input
                                    type="number"
                                    required
                                    min="1"
                                    max={formData.discount_type === "percentage" ? "100" : "999999"}
                                    step="0.01"
                                    className="w-full border rounded-lg px-3 py-2"
                                    value={formData.discount_value}
                                    onChange={(e) => setFormData({ ...formData, discount_value: parseFloat(e.target.value) || 0 })}
                                />
                                <span className="text-xs text-500 mt-1 block">
                                    {formData.discount_type === "percentage" ? "1-100%" : "Valor em R$"}
                                </span>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-700 mb-1">
                                    Valor Mínimo do Pedido
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    className="w-full border rounded-lg px-3 py-2"
                                    value={formData.min_order_value}
                                    onChange={(e) => setFormData({ ...formData, min_order_value: e.target.value })}
                                    placeholder="Opcional"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-700 mb-1">
                                    Máximo de Usos
                                </label>
                                <input
                                    type="number"
                                    min="1"
                                    className="w-full border rounded-lg px-3 py-2"
                                    value={formData.max_uses}
                                    onChange={(e) => setFormData({ ...formData, max_uses: e.target.value })}
                                    placeholder="Opcional"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-700 mb-1">
                                    Data de Expiração
                                </label>
                                <input
                                    type="date"
                                    className="w-full border rounded-lg px-3 py-2"
                                    value={formData.expires_at}
                                    onChange={(e) => setFormData({ ...formData, expires_at: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                id="active"
                                checked={formData.active}
                                onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                                className="h-4 w-4"
                            />
                            <label htmlFor="active" className="text-sm text-700">
                                Cupom ativo
                            </label>
                        </div>

                        <div className="flex justify-end gap-3 pt-4">
                            <button
                                type="button"
                                onClick={resetForm}
                                className="px-4 py-2 border rounded-lg hover:bg-background-50"
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                className="bg-blue-600 text px-4 py-2 rounded-lg hover:bg-blue-700"
                            >
                                {editingCoupon ? "Atualizar" : "Criar"} Cupom
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Erro */}
            {error && (
                <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                    <p>{error}</p>
                </div>
            )}

            {/* Loading */}
            {loading ? (
                <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-600">Carregando cupons...</p>
                </div>
            ) : (
                /* Tabela de Cupons */
                <div className="bg-background rounded-lg shadow overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-background-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-500 uppercase tracking-wider">
                                        Código
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-500 uppercase tracking-wider">
                                        Desconto
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-500 uppercase tracking-wider">
                                        Valor Mínimo
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-500 uppercase tracking-wider">
                                        Usos
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-500 uppercase tracking-wider">
                                        Expiração
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-500 uppercase tracking-wider">
                                        Ações
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-background divide-y divide-gray-200">
                                {filteredCoupons.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-6 py-12 text-center text-500">
                                            Nenhum cupom encontrado
                                        </td>
                                    </tr>
                                ) : (
                                    filteredCoupons.map((coupon) => {
                                        const status = getCouponStatus(coupon)
                                        return (
                                            <tr key={coupon.id} className="hover:bg-background-50">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-mono font-bold text-lg">
                                                            {coupon.code}
                                                        </span>
                                                        <button
                                                            onClick={() => handleCopyCode(coupon.code)}
                                                            className="text-400 hover:text-600"
                                                            title="Copiar código"
                                                        >
                                                            <Copy size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="text-sm font-bold text-blue-600">
                                                        {getCouponDisplayValue(coupon)}
                                                    </div>
                                                    <div className="text-xs text-500 capitalize">
                                                        {coupon.discount_type === 'percentage' ? 'Porcentagem' : 'Valor fixo'}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="text-sm text-900">
                                                        {getMinOrderDisplay(coupon)}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="text-sm text-900">
                                                        {getUsageDisplay(coupon)}
                                                    </div>
                                                    {coupon.coupon_usage && coupon.coupon_usage.length > 0 && (
                                                        <div className="text-xs text-500">
                                                            Total: {formatCurrency(calculateTotalDiscount(coupon))}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="text-sm text-900">
                                                        {getExpiryDisplay(coupon)}
                                                    </div>
                                                    {coupon.expires_at && (
                                                        <div className="text-xs text-500">
                                                            {formatDate(coupon.expires_at)}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${status.color}`}>
                                                        {status.label}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => handleEdit(coupon)}
                                                            className="text-blue-600 hover:text-blue-900"
                                                            title="Editar"
                                                        >
                                                            <Edit size={18} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDelete(coupon.id)}
                                                            className="text-red-600 hover:text-red-900"
                                                            title="Excluir"
                                                        >
                                                            <Trash2 size={18} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        )
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Estatísticas */}
            {!loading && coupons.length > 0 && (
                <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-background p-4 rounded-lg shadow">
                        <h3 className="text-sm font-medium text-500">Total de Cupons</h3>
                        <p className="text-2xl font-bold mt-2">{coupons.length}</p>
                    </div>
                    <div className="bg-background p-4 rounded-lg shadow">
                        <h3 className="text-sm font-medium text-500">Cupons Ativos</h3>
                        <p className="text-2xl font-bold mt-2 text-green-600">
                            {coupons.filter(c => isCouponValid(c)).length}
                        </p>
                    </div>
                    <div className="bg-background p-4 rounded-lg shadow">
                        <h3 className="text-sm font-medium text-500">Total de Usos</h3>
                        <p className="text-2xl font-bold mt-2">
                            {coupons.reduce((sum, c) => sum + c.used_count, 0)}
                        </p>
                    </div>
                    <div className="bg-background p-4 rounded-lg shadow">
                        <h3 className="text-sm font-medium text-500">Desconto Total</h3>
                        <p className="text-2xl font-bold mt-2">
                            {formatCurrency(coupons.reduce((sum: number, coupon: { coupon_usage?: Array<{ discount_amount: number }> }) => {
                                const usage = coupon.coupon_usage || []
                                return sum + usage.reduce((s: number, u: { discount_amount: number }) => s + (u.discount_amount || 0), 0)
                            }, 0))}
                        </p>
                    </div>
                </div>
            )}
        </div>
    )
}