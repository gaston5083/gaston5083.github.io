import React from "react";
import { LOGO_URL, WHATSAPP_NUMBER } from "../lib/api";
import { MapPin, Phone, Mail, Instagram } from "lucide-react";

const Footer = () => {
  return (
    <footer id="contacto" className="relative border-t border-[#1F1F22] bg-black mt-24" data-testid="main-footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-2">
          <img src={LOGO_URL} alt="Chungy Impresiones" className="h-16 w-16 object-cover" />
          <p className="mt-4 text-[#A1A1AA] text-sm max-w-md font-body">
            Imprenta digital especializada en impresión 3D, gran formato, stickers, vinilos,
            tarjetas y folletos. Calidad profesional, entrega rápida.
          </p>
        </div>

        <div>
          <div className="font-mono-tech text-[10px] text-[#06B6D4] mb-4">CONTACTO</div>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-2 text-[#A1A1AA]"><Phone className="w-4 h-4 mt-0.5 text-[#FACC15]" /> +54 9 11 2535-2185</li>
            <li className="flex gap-2 text-[#A1A1AA]"><Mail className="w-4 h-4 mt-0.5 text-[#FACC15]" /> chungyimpresiones@gmail.com</li>
            <li className="flex gap-2 text-[#A1A1AA]"><MapPin className="w-4 h-4 mt-0.5 text-[#FACC15]" /> Buenos Aires, Argentina</li>
          </ul>
        </div>

        <div>
          <div className="font-mono-tech text-[10px] text-[#06B6D4] mb-4">SEGUINOS</div>
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}`}
            target="_blank"
            rel="noreferrer"
            className="btn-wa !py-2 text-xs"
            data-testid="footer-whatsapp-btn"
          >
            Escribir por WhatsApp
          </a>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-2 text-[#A1A1AA] hover:text-[#FACC15] transition-colors text-sm"
            data-testid="footer-instagram"
          >
            <Instagram className="w-4 h-4" /> @chungyimpresiones
          </a>
        </div>
      </div>

      <div className="border-t border-[#1F1F22] py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between gap-2 font-mono-tech text-[10px] text-[#A1A1AA]">
          <span>© {new Date().getFullYear()} CHUNGY IMPRESIONES · TODOS LOS DERECHOS RESERVADOS</span>
          <span>BUILT WITH <span className="text-[#FACC15]">■</span> IN ARGENTINA</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
