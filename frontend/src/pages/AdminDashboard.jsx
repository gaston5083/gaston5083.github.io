import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, clearToken, formatARS, LOGO_URL, getToken } from "../lib/api";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Label } from "../components/ui/label";
import { toast } from "sonner";
import { Plus, Edit, Trash2, LogOut, Package, ShoppingBag, X, Home } from "lucide-react";

const emptyForm = { name: "", description: "", price: "", category: "", image_url: "", stock: 999, active: true };

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState("products");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | "create" | { ...product }
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      navigate("/admin/login");
    }
  }, [navigate]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [pRes, oRes] = await Promise.all([
        api.get("/products", { params: { only_active: false } }),
        api.get("/orders"),
      ]);
      setProducts(pRes.data);
      setOrders(oRes.data);
    } catch (e) {
      if (e?.response?.status === 401) {
        clearToken();
        navigate("/admin/login");
      } else {
        toast.error("Error al cargar datos");
      }
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { loadData(); /* eslint-disable-line */ }, []);

  const handleLogout = () => {
    clearToken();
    navigate("/admin/login");
  };

  const openCreate = () => { setForm(emptyForm); setModal("create"); };
  const openEdit = (p) => { setForm({ ...p, price: p.price, stock: p.stock }); setModal(p); };
  const closeModal = () => { setModal(null); setForm(emptyForm); };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: parseFloat(form.price),
        stock: parseInt(form.stock) || 0,
      };
      if (modal === "create") {
        await api.post("/products", payload);
        toast.success("Producto creado");
      } else {
        await api.put(`/products/${modal.id}`, payload);
        toast.success("Producto actualizado");
      }
      closeModal();
      loadData();
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Error al guardar");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Eliminar este producto?")) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success("Eliminado");
      loadData();
    } catch {
      toast.error("Error al eliminar");
    }
  };

  const statusColor = (s) => {
    switch (s) {
      case "approved": return "text-[#25D366] border-[#25D366]";
      case "rejected": return "text-red-500 border-red-500";
      case "whatsapp_sent": return "text-[#FACC15] border-[#FACC15]";
      default: return "text-[#06B6D4] border-[#06B6D4]";
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex" data-testid="admin-dashboard">
      {/* Sidebar */}
      <aside className="w-64 border-r border-[#1F1F22] bg-[#0A0A0A] flex-shrink-0 hidden md:flex flex-col">
        <div className="p-6 border-b border-[#1F1F22] flex items-center gap-3">
          <img src={LOGO_URL} alt="logo" className="h-10 w-10 object-cover" />
          <div>
            <div className="font-heading font-black text-white text-sm uppercase">Admin</div>
            <div className="font-mono-tech text-[10px] text-[#A1A1AA]">CHUNGY</div>
          </div>
        </div>
        <nav className="p-4 space-y-1 flex-1">
          <button
            onClick={() => setTab("products")}
            className={`w-full flex items-center gap-3 px-4 py-3 font-mono-tech text-xs transition-colors ${tab === "products" ? "bg-[#06B6D4] text-black" : "text-[#A1A1AA] hover:bg-[#121212]"}`}
            data-testid="tab-products"
          >
            <Package className="w-4 h-4" /> PRODUCTOS ({products.length})
          </button>
          <button
            onClick={() => setTab("orders")}
            className={`w-full flex items-center gap-3 px-4 py-3 font-mono-tech text-xs transition-colors ${tab === "orders" ? "bg-[#06B6D4] text-black" : "text-[#A1A1AA] hover:bg-[#121212]"}`}
            data-testid="tab-orders"
          >
            <ShoppingBag className="w-4 h-4" /> PEDIDOS ({orders.length})
          </button>
        </nav>
        <div className="p-4 border-t border-[#1F1F22] space-y-2">
          <button onClick={() => navigate("/")} className="w-full flex items-center gap-3 px-4 py-3 font-mono-tech text-xs text-[#A1A1AA] hover:text-[#06B6D4] border border-[#1F1F22] hover:border-[#06B6D4] transition-colors" data-testid="tab-home">
            <Home className="w-4 h-4" /> IR A LA TIENDA
          </button>
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 font-mono-tech text-xs text-[#A1A1AA] hover:text-red-500 border border-[#1F1F22] hover:border-red-500 transition-colors" data-testid="logout-btn">
            <LogOut className="w-4 h-4" /> CERRAR SESIÓN
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-4 sm:p-8 overflow-auto">
        <div className="flex items-center justify-between mb-8 md:hidden">
          <button onClick={handleLogout} className="btn-ghost !py-2 text-xs"><LogOut className="w-4 h-4 mr-1" /> Salir</button>
        </div>

        {tab === "products" && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="font-mono-tech text-xs text-[#06B6D4]">CATÁLOGO</div>
                <h1 className="font-heading font-black uppercase text-3xl text-white mt-1">Productos</h1>
              </div>
              <button onClick={openCreate} className="btn-yellow gap-2" data-testid="create-product-btn">
                <Plus className="w-4 h-4" /> Nuevo
              </button>
            </div>

            <div className="industrial-card overflow-x-auto">
              <table className="w-full text-sm" data-testid="products-table">
                <thead>
                  <tr className="border-b border-[#1F1F22] text-[#A1A1AA] font-mono-tech text-[10px]">
                    <th className="text-left p-4">PRODUCTO</th>
                    <th className="text-left p-4">CATEGORÍA</th>
                    <th className="text-left p-4">PRECIO</th>
                    <th className="text-left p-4">STOCK</th>
                    <th className="text-left p-4">ESTADO</th>
                    <th className="text-right p-4">ACCIONES</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={6} className="p-8 text-center text-[#A1A1AA] font-mono-tech text-xs">CARGANDO...</td></tr>
                  ) : products.length === 0 ? (
                    <tr><td colSpan={6} className="p-8 text-center text-[#A1A1AA] font-mono-tech text-xs">SIN PRODUCTOS</td></tr>
                  ) : (
                    products.map((p) => (
                      <tr key={p.id} className="border-b border-[#1F1F22] hover:bg-[#0A0A0A]" data-testid={`admin-product-row-${p.id}`}>
                        <td className="p-4 flex items-center gap-3">
                          <img src={p.image_url} alt="" className="w-10 h-10 object-cover border border-[#1F1F22]" />
                          <span className="text-white font-body">{p.name}</span>
                        </td>
                        <td className="p-4 text-[#A1A1AA] font-mono-tech text-xs">{p.category}</td>
                        <td className="p-4 text-[#06B6D4] font-mono-tech">{formatARS(p.price)}</td>
                        <td className="p-4 text-[#A1A1AA] font-mono-tech">{p.stock}</td>
                        <td className="p-4">
                          <span className={`font-mono-tech text-[10px] px-2 py-1 border ${p.active ? "border-[#25D366] text-[#25D366]" : "border-[#A1A1AA] text-[#A1A1AA]"}`}>
                            {p.active ? "ACTIVO" : "OCULTO"}
                          </span>
                        </td>
                        <td className="p-4 flex gap-2 justify-end">
                          <button onClick={() => openEdit(p)} className="p-2 border border-[#1F1F22] hover:border-[#06B6D4]" data-testid={`edit-product-${p.id}`}>
                            <Edit className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDelete(p.id)} className="p-2 border border-[#1F1F22] hover:border-red-500 hover:text-red-500" data-testid={`delete-product-${p.id}`}>
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "orders" && (
          <div>
            <div className="mb-6">
              <div className="font-mono-tech text-xs text-[#06B6D4]">HISTORIAL</div>
              <h1 className="font-heading font-black uppercase text-3xl text-white mt-1">Pedidos</h1>
            </div>

            <div className="space-y-4">
              {loading ? (
                <div className="text-center p-8 text-[#A1A1AA] font-mono-tech text-xs">CARGANDO...</div>
              ) : orders.length === 0 ? (
                <div className="text-center p-8 text-[#A1A1AA] font-mono-tech text-xs">SIN PEDIDOS</div>
              ) : (
                orders.map((o) => (
                  <div key={o.id} className="industrial-card p-5" data-testid={`admin-order-${o.id}`}>
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="font-mono-tech text-[10px] text-[#A1A1AA]">PEDIDO #{o.id.slice(0, 8)}</div>
                        <div className="font-heading font-bold text-white text-lg mt-1">{o.customer_name}</div>
                        <div className="text-[#A1A1AA] text-sm">{o.customer_email}{o.customer_phone ? ` · ${o.customer_phone}` : ""}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono-tech text-2xl text-[#FACC15]">{formatARS(o.total)}</div>
                        <div className="flex gap-2 mt-1 justify-end">
                          <span className="font-mono-tech text-[10px] text-[#A1A1AA]">{o.payment_method === "whatsapp" ? "WHATSAPP" : "MERCADO PAGO"}</span>
                          <span className={`font-mono-tech text-[10px] px-2 py-0.5 border ${statusColor(o.status)}`}>{o.status.toUpperCase()}</span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 border-t border-[#1F1F22] pt-4 space-y-1">
                      {o.items.map((i, idx) => (
                        <div key={idx} className="flex justify-between text-sm">
                          <span className="text-[#A1A1AA]">{i.quantity}x {i.name}</span>
                          <span className="font-mono-tech text-white">{formatARS(i.price * i.quantity)}</span>
                        </div>
                      ))}
                    </div>
                    {o.notes && (
                      <div className="mt-3 pt-3 border-t border-[#1F1F22]">
                        <div className="font-mono-tech text-[10px] text-[#A1A1AA] mb-1">NOTAS</div>
                        <div className="text-sm text-white">{o.notes}</div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>

      {/* Modal */}
      {modal !== null && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={closeModal}>
          <div className="industrial-card w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="font-mono-tech text-[10px] text-[#06B6D4]">{modal === "create" ? "NUEVO" : "EDITAR"}</div>
                <h2 className="font-heading font-black uppercase text-2xl text-white mt-1">Producto</h2>
              </div>
              <button onClick={closeModal} className="p-2 border border-[#1F1F22] hover:border-red-500 hover:text-red-500" data-testid="close-modal-btn">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4" data-testid="product-form">
              <div>
                <Label className="font-mono-tech text-[10px] text-[#A1A1AA]">NOMBRE *</Label>
                <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="bg-black border-[#1F1F22] focus:border-[#06B6D4] mt-1" data-testid="form-name" />
              </div>
              <div>
                <Label className="font-mono-tech text-[10px] text-[#A1A1AA]">DESCRIPCIÓN *</Label>
                <Textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="bg-black border-[#1F1F22] focus:border-[#06B6D4] mt-1" data-testid="form-description" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="font-mono-tech text-[10px] text-[#A1A1AA]">PRECIO ARS *</Label>
                  <Input required type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="bg-black border-[#1F1F22] focus:border-[#06B6D4] mt-1" data-testid="form-price" />
                </div>
                <div>
                  <Label className="font-mono-tech text-[10px] text-[#A1A1AA]">STOCK</Label>
                  <Input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="bg-black border-[#1F1F22] focus:border-[#06B6D4] mt-1" data-testid="form-stock" />
                </div>
              </div>
              <div>
                <Label className="font-mono-tech text-[10px] text-[#A1A1AA]">CATEGORÍA *</Label>
                <Input required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="bg-black border-[#1F1F22] focus:border-[#06B6D4] mt-1" data-testid="form-category" />
              </div>
              <div>
                <Label className="font-mono-tech text-[10px] text-[#A1A1AA]">URL IMAGEN *</Label>
                <Input required value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} className="bg-black border-[#1F1F22] focus:border-[#06B6D4] mt-1" data-testid="form-image-url" />
              </div>
              <label className="flex items-center gap-2 text-sm text-[#A1A1AA] cursor-pointer">
                <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="accent-[#06B6D4]" data-testid="form-active" />
                <span className="font-mono-tech text-[10px]">PRODUCTO ACTIVO</span>
              </label>
              <button type="submit" disabled={saving} className="btn-primary w-full disabled:opacity-60" data-testid="save-product-btn">
                {saving ? "GUARDANDO..." : "GUARDAR"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
