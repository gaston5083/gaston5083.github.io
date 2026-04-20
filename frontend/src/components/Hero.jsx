import React from "react";
import { ArrowRight, Zap } from "lucide-react";

const Hero = () => {
  return (
    <section className="relative overflow-hidden border-b border-[#1F1F22]" data-testid="hero-section">
      {/* Grid bg */}
      <div className="absolute inset-0 grid-bg opacity-40 pointer-events-none" />
      {/* Color glows */}
      <div className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full bg-[#06B6D4] opacity-10 blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] rounded-full bg-[#FACC15] opacity-10 blur-[120px] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-32">
        <div className="flex items-center gap-2 mb-6 anim-fade-up" style={{ animationDelay: "0.1s" }}>
          <span className="inline-flex items-center gap-1 px-3 py-1 border border-[#06B6D4]/40 bg-[#06B6D4]/5 text-[#06B6D4] font-mono-tech text-[10px]">
            <Zap className="w-3 h-3" /> IMPRESIÓN DIGITAL · CABA
          </span>
        </div>

        <h1
          className="font-heading font-black uppercase leading-[0.9] tracking-tighter text-5xl sm:text-6xl lg:text-8xl text-white anim-fade-up"
          style={{ animationDelay: "0.2s" }}
          data-testid="hero-title"
        >
          Tu idea
          <br />
          <span className="text-[#FACC15]">impresa</span> <span className="text-white">en</span>
          <br />
          <span className="text-[#06B6D4]">24 horas.</span>
        </h1>

        <p
          className="mt-8 max-w-2xl text-[#A1A1AA] text-base sm:text-lg font-body anim-fade-up"
          style={{ animationDelay: "0.3s" }}
        >
          Tarjetas personales, folletos, stickers, vinilos, impresión 3D y gran formato.
          Comprá online, pagá con Mercado Pago o coordiná tu pedido por WhatsApp.
        </p>

        <div className="mt-10 flex flex-wrap gap-4 anim-fade-up" style={{ animationDelay: "0.4s" }}>
          <a href="#productos" className="btn-primary" data-testid="hero-cta-productos">
            Ver productos <ArrowRight className="w-4 h-4 ml-2" />
          </a>
          <a
            href="https://wa.me/5491125352185?text=Hola!%20Quiero%20consultar%20por%20un%20trabajo%20de%20impresi%C3%B3n."
            target="_blank"
            rel="noreferrer"
            className="btn-ghost"
            data-testid="hero-cta-whatsapp"
          >
            Consultar por WhatsApp
          </a>
        </div>

        {/* Stats */}
        <div
          className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-px bg-[#1F1F22] border border-[#1F1F22] anim-fade-up"
          style={{ animationDelay: "0.5s" }}
        >
          {[
            { k: "+10", l: "AÑOS" },
            { k: "+5K", l: "CLIENTES" },
            { k: "24H", l: "ENTREGA EXPRESS" },
            { k: "HD", l: "CALIDAD 1440DPI" },
          ].map((s) => (
            <div key={s.l} className="bg-black p-6">
              <div className="font-heading font-black text-3xl sm:text-4xl text-white">{s.k}</div>
              <div className="font-mono-tech text-[10px] text-[#A1A1AA] mt-2">{s.l}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Hero;
