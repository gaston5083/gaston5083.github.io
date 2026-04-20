import React, { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "./ui/sheet";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { Minus, Plus, Trash2, X, Send, CreditCard } from "lucide-react";
import { useCart } from "../context/CartContext";
import { api, formatARS, WHATSAPP_NUMBER } from "../lib/api";
import { toast } from "sonner";

const CartDrawer = () => {
  const { items, updateQty, removeItem, clear, total, isOpen, setIsOpen } = useCart();
  const [step, setStep] = useState("cart"); // cart | form
  const [method, setMethod] = useState(null); // "mercado_pago" | "whatsapp"
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    customer_name: "",
    customer_email: "",
    customer_phone: "",
    notes: "",
  });

  const reset = () => {
    setStep("cart");
    setMethod(null);
    setLoading(false);
  };

  const startCheckout = (m) => {
    if (items.length === 0) {
      toast.error("Tu carrito está vacío");
      return;
    }
    setMethod(m);
    setStep("form");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.customer_name.trim() || !form.customer_email.trim()) {
      toast.error("Completá tu nombre y email");
      return;
    }
    setLoading(true);
    try {
      const { data: order } = await api.post("/orders", {
        ...form,
        items,
        payment_method: method,
      });

      if (method === "whatsapp") {
        // Build WhatsApp message
        const lines = [
          `*NUEVO PEDIDO - CHUNGY IMPRESIONES*`,
          ``,
          `*Cliente:* ${order.customer_name}`,
          `*Email:* ${order.customer_email}`,
          order.customer_phone ? `*Teléfono:* ${order.customer_phone}` : null,
          ``,
          `*Productos:*`,
          ...items.map((i) => `- ${i.quantity}x ${i.name} (${formatARS(i.price)})`),
          ``,
          `*TOTAL: ${formatARS(total)}*`,
          ``,
          form.notes ? `*Notas:* ${form.notes}` : null,
          ``,
          `_Pedido #${order.id.slice(0, 8)}_`,
        ].filter(Boolean);
        const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
        clear();
        setIsOpen(false);
        reset();
        window.open(url, "_blank");
        toast.success("Pedido enviado por WhatsApp");
      } else {
        // Mercado Pago
        const { data: pref } = await api.post("/payment/create-preference", { order_id: order.id });
        clear();
        setIsOpen(false);
        reset();
        window.location.href = pref.init_point;
      }
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.detail || "Error al procesar el pedido");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={(o) => { setIsOpen(o); if (!o) reset(); }}>
      <SheetContent
        side="right"
        className="bg-[#0A0A0A] border-l border-[#1F1F22] text-white w-full sm:max-w-md p-0 flex flex-col"
        data-testid="cart-drawer"
      >
        <SheetHeader className="p-6 border-b border-[#1F1F22]">
          <SheetTitle className="font-heading font-black uppercase text-2xl tracking-tight text-white flex items-center gap-2">
            {step === "cart" ? "Tu carrito" : "Finalizar pedido"}
            <span className="font-mono-tech text-xs text-[#A1A1AA]">({items.length})</span>
          </SheetTitle>
        </SheetHeader>

        {step === "cart" && (
          <>
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {items.length === 0 ? (
                <div className="text-center py-20">
                  <div className="font-mono-tech text-xs text-[#A1A1AA] mb-2">EMPTY</div>
                  <div className="text-white font-heading uppercase">Carrito vacío</div>
                  <p className="text-[#A1A1AA] text-sm mt-2">Añadí productos desde el catálogo.</p>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.product_id}
                    className="flex gap-3 p-3 border border-[#1F1F22] bg-black"
                    data-testid={`cart-item-${item.product_id}`}
                  >
                    <img src={item.image_url} alt="" className="w-20 h-20 object-cover" />
                    <div className="flex-1 min-w-0">
                      <div className="font-heading text-sm uppercase text-white truncate">{item.name}</div>
                      <div className="font-mono-tech text-xs text-[#06B6D4] mt-1">
                        {formatARS(item.price)}
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          onClick={() => updateQty(item.product_id, item.quantity - 1)}
                          className="w-7 h-7 border border-[#1F1F22] hover:border-[#06B6D4] flex items-center justify-center"
                          data-testid={`qty-minus-${item.product_id}`}
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-mono-tech text-sm w-6 text-center" data-testid={`qty-value-${item.product_id}`}>
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQty(item.product_id, item.quantity + 1)}
                          className="w-7 h-7 border border-[#1F1F22] hover:border-[#06B6D4] flex items-center justify-center"
                          data-testid={`qty-plus-${item.product_id}`}
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => removeItem(item.product_id)}
                          className="ml-auto w-7 h-7 border border-[#1F1F22] hover:border-red-500 hover:text-red-500 flex items-center justify-center"
                          data-testid={`remove-${item.product_id}`}
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-[#1F1F22] p-6 space-y-4">
                <div className="flex items-end justify-between">
                  <div className="font-mono-tech text-xs text-[#A1A1AA]">TOTAL</div>
                  <div className="font-mono-tech text-2xl text-[#FACC15] font-bold" data-testid="cart-total">
                    {formatARS(total)}
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    onClick={() => startCheckout("mercado_pago")}
                    className="btn-primary gap-2"
                    data-testid="checkout-mp-btn"
                  >
                    <CreditCard className="w-4 h-4" /> Pagar con Mercado Pago
                  </button>
                  <button
                    onClick={() => startCheckout("whatsapp")}
                    className="btn-wa"
                    data-testid="checkout-wa-btn"
                  >
                    <Send className="w-4 h-4" /> Enviar por WhatsApp
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {step === "form" && (
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4" data-testid="checkout-form">
            <div className="font-mono-tech text-[10px] text-[#A1A1AA]">
              MÉTODO: {method === "whatsapp" ? "WHATSAPP" : "MERCADO PAGO"}
            </div>
            <div>
              <Label htmlFor="customer_name" className="font-mono-tech text-[10px] text-[#A1A1AA]">NOMBRE COMPLETO *</Label>
              <Input
                id="customer_name"
                value={form.customer_name}
                onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                required
                className="bg-black border-[#1F1F22] focus:border-[#06B6D4] mt-1"
                data-testid="form-customer-name"
              />
            </div>
            <div>
              <Label htmlFor="customer_email" className="font-mono-tech text-[10px] text-[#A1A1AA]">EMAIL *</Label>
              <Input
                id="customer_email"
                type="email"
                value={form.customer_email}
                onChange={(e) => setForm({ ...form, customer_email: e.target.value })}
                required
                className="bg-black border-[#1F1F22] focus:border-[#06B6D4] mt-1"
                data-testid="form-customer-email"
              />
            </div>
            <div>
              <Label htmlFor="customer_phone" className="font-mono-tech text-[10px] text-[#A1A1AA]">TELÉFONO</Label>
              <Input
                id="customer_phone"
                value={form.customer_phone}
                onChange={(e) => setForm({ ...form, customer_phone: e.target.value })}
                className="bg-black border-[#1F1F22] focus:border-[#06B6D4] mt-1"
                data-testid="form-customer-phone"
              />
            </div>
            <div>
              <Label htmlFor="notes" className="font-mono-tech text-[10px] text-[#A1A1AA]">NOTAS / ESPECIFICACIONES</Label>
              <Textarea
                id="notes"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                rows={3}
                className="bg-black border-[#1F1F22] focus:border-[#06B6D4] mt-1"
                data-testid="form-notes"
              />
            </div>

            <div className="border-t border-[#1F1F22] pt-4">
              <div className="flex justify-between font-mono-tech text-sm">
                <span className="text-[#A1A1AA]">TOTAL</span>
                <span className="text-[#FACC15] font-bold text-lg">{formatARS(total)}</span>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setStep("cart")} className="btn-ghost flex-1" data-testid="form-back-btn">
                Volver
              </button>
              <button type="submit" disabled={loading} className={`${method === "whatsapp" ? "btn-wa" : "btn-primary"} flex-1 disabled:opacity-60`} data-testid="form-submit-btn">
                {loading ? "Procesando..." : method === "whatsapp" ? "Enviar pedido" : "Ir a pagar"}
              </button>
            </div>
          </form>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default CartDrawer;
