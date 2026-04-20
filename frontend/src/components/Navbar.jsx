import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingCart, Printer, User } from "lucide-react";
import { useCart } from "../context/CartContext";
import { LOGO_URL } from "../lib/api";

const Navbar = () => {
  const { count, setIsOpen } = useCart();
  const navigate = useNavigate();

  return (
    <header
      className="sticky top-0 z-40 w-full backdrop-blur-md bg-black/80 border-b border-[#1F1F22]"
      data-testid="main-navbar"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3" data-testid="home-logo-link">
          <img src={LOGO_URL} alt="Chungy Impresiones" className="h-10 w-10 object-cover rounded-sm" />
          <div className="hidden sm:block">
            <div className="font-heading font-black text-white leading-none text-lg tracking-tight">
              CH<span className="text-[#FACC15]">UN</span>GY
            </div>
            <div className="font-mono-tech text-[10px] text-[#A1A1AA] mt-0.5">IMPRESIONES</div>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-8 font-mono-tech text-xs text-[#A1A1AA]">
          <a href="#productos" className="hover:text-[#06B6D4] transition-colors" data-testid="nav-productos">Productos</a>
          <a href="#servicios" className="hover:text-[#06B6D4] transition-colors" data-testid="nav-servicios">Servicios</a>
          <a href="#contacto" className="hover:text-[#06B6D4] transition-colors" data-testid="nav-contacto">Contacto</a>
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate("/admin/login")}
            className="p-2 hover:bg-[#121212] border border-[#1F1F22] hover:border-[#06B6D4] transition-colors rounded-sm"
            data-testid="nav-admin-btn"
            title="Admin"
          >
            <User className="w-5 h-5 text-white" />
          </button>

          <button
            onClick={() => setIsOpen(true)}
            className="relative p-2 hover:bg-[#121212] border border-[#1F1F22] hover:border-[#FACC15] transition-colors rounded-sm"
            data-testid="nav-cart-btn"
            aria-label="Abrir carrito"
          >
            <ShoppingCart className="w-5 h-5 text-white" />
            {count > 0 && (
              <span
                className="absolute -top-1 -right-1 bg-[#FACC15] text-black text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center font-mono-tech"
                data-testid="cart-count-badge"
              >
                {count}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
