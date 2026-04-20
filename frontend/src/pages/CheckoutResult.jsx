import React from "react";
import { Link, useParams } from "react-router-dom";
import { CheckCircle, XCircle, Clock, Home } from "lucide-react";
import { LOGO_URL } from "../lib/api";

const config = {
  success: { icon: CheckCircle, color: "#25D366", title: "¡PAGO APROBADO!", desc: "Recibimos tu pago correctamente. Te contactaremos pronto por email para coordinar la entrega." },
  failure: { icon: XCircle, color: "#ef4444", title: "PAGO RECHAZADO", desc: "No pudimos procesar tu pago. Podés intentarlo de nuevo o contactarnos por WhatsApp." },
  pending: { icon: Clock, color: "#FACC15", title: "PAGO PENDIENTE", desc: "Tu pago está siendo procesado. Te enviaremos un email cuando se confirme." },
};

const CheckoutResult = () => {
  const { status } = useParams();
  const cfg = config[status] || config.pending;
  const Icon = cfg.icon;
  return (
    <div className="min-h-screen bg-black text-white grid-bg relative overflow-hidden">
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full opacity-10 blur-[120px]" style={{ background: cfg.color }} />
      <div className="relative max-w-md mx-auto px-6 py-20 text-center">
        <img src={LOGO_URL} alt="logo" className="h-16 w-16 mx-auto mb-8" />
        <Icon className="w-20 h-20 mx-auto mb-6" style={{ color: cfg.color }} />
        <h1 className="font-heading font-black uppercase text-3xl text-white mb-4" data-testid="checkout-result-title">{cfg.title}</h1>
        <p className="text-[#A1A1AA] font-body">{cfg.desc}</p>
        <Link to="/" className="btn-primary mt-10 inline-flex" data-testid="back-home-btn">
          <Home className="w-4 h-4 mr-2" /> VOLVER A LA TIENDA
        </Link>
      </div>
    </div>
  );
};

export default CheckoutResult;
