import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import ProductCard from "../components/ProductCard";
import CartDrawer from "../components/CartDrawer";
import FloatingWhatsApp from "../components/FloatingWhatsApp";
import Footer from "../components/Footer";

const Home = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selected, setSelected] = useState("Todos");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [pRes, cRes] = await Promise.all([
          api.get("/products"),
          api.get("/products/categories"),
        ]);
        setProducts(pRes.data);
        setCategories(cRes.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const filtered = selected === "Todos" ? products : products.filter((p) => p.category === selected);

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />
      <Hero />

      {/* Marquee ticker */}
      <section className="border-b border-[#1F1F22] bg-[#FACC15] overflow-hidden" data-testid="ticker-section">
        <div className="flex marquee-track whitespace-nowrap py-3">
          {Array(2).fill(0).map((_, i) => (
            <div key={i} className="flex gap-10 pr-10 font-heading font-black uppercase text-black text-sm">
              {["3D PRINTING", "■", "GRAN FORMATO", "■", "STICKERS", "■", "VINILOS", "■", "TARJETAS", "■", "FOLLETOS", "■", "FOTOS", "■", "24HS EXPRESS", "■"].map((t, j) => (
                <span key={j} className="flex items-center">{t}</span>
              ))}
            </div>
          ))}
        </div>
      </section>

      <section id="productos" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20" data-testid="products-section">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="font-mono-tech text-xs text-[#06B6D4]">CATÁLOGO</div>
            <h2 className="font-heading font-black uppercase text-4xl sm:text-5xl text-white mt-2 tracking-tight">
              Nuestros <span className="text-[#FACC15]">servicios</span>
            </h2>
          </div>
          <div className="flex flex-wrap gap-2" data-testid="category-filters">
            {["Todos", ...categories].map((c) => (
              <button
                key={c}
                onClick={() => setSelected(c)}
                className={`font-mono-tech text-[10px] px-3 py-2 border transition-colors ${
                  selected === c
                    ? "bg-[#06B6D4] text-black border-[#06B6D4]"
                    : "border-[#1F1F22] text-[#A1A1AA] hover:border-[#06B6D4] hover:text-[#06B6D4]"
                }`}
                data-testid={`filter-${c.replace(/\s+/g, "-").toLowerCase()}`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20 text-[#A1A1AA] font-mono-tech text-xs">CARGANDO...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-[#A1A1AA] font-mono-tech text-xs">SIN PRODUCTOS</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* Services strip */}
      <section id="servicios" className="border-y border-[#1F1F22] bg-[#0A0A0A] py-16" data-testid="services-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-px bg-[#1F1F22] border border-[#1F1F22]">
          {[
            { t: "PAGÁ ONLINE", d: "Tarjetas, transferencia y todos los medios de Mercado Pago." },
            { t: "ENTREGA EXPRESS", d: "Retiro en local o envíos a todo el país en 24-72hs." },
            { t: "CONSULTA DIRECTA", d: "Envianos el pedido por WhatsApp y coordinamos al instante." },
          ].map((s) => (
            <div key={s.t} className="bg-black p-8">
              <div className="font-mono-tech text-[10px] text-[#FACC15]">■ ■ ■</div>
              <div className="font-heading font-black uppercase text-white text-xl mt-3">{s.t}</div>
              <div className="text-[#A1A1AA] text-sm mt-2 font-body">{s.d}</div>
            </div>
          ))}
        </div>
      </section>

      <Footer />
      <CartDrawer />
      <FloatingWhatsApp />
    </div>
  );
};

export default Home;
