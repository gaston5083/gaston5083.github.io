import React from "react";
import { WHATSAPP_NUMBER } from "../lib/api";

const FloatingWhatsApp = () => {
  const message = encodeURIComponent("Hola! Quiero consultar por un trabajo de impresión.");
  return (
    <a
      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`}
      target="_blank"
      rel="noreferrer"
      className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#1EBE5A] text-black flex items-center justify-center shadow-lg pulse-ring transition-all active:scale-95"
      data-testid="floating-whatsapp"
      aria-label="Abrir WhatsApp"
    >
      <svg viewBox="0 0 32 32" className="w-7 h-7 fill-black" aria-hidden>
        <path d="M19.11 17.205c-.372 0-1.088 1.39-1.518 1.39a.63.63 0 0 1-.315-.1c-.802-.402-1.504-.817-2.163-1.447-.545-.516-1.146-1.29-1.46-1.963a.426.426 0 0 1-.073-.215c0-.33.99-.945.99-1.49 0-.143-.73-2.09-.832-2.335-.143-.372-.214-.487-.6-.487-.187 0-.36-.043-.53-.043-.302 0-.53.115-.746.315-.688.645-1.032 1.318-1.06 2.264v.114c-.015.99.472 1.977 1.017 2.78 1.23 1.82 2.506 3.41 4.554 4.34.616.287 2.035.93 2.712.93.645 0 2.062-.57 2.18-1.29a2.145 2.145 0 0 0 .13-.718c0-.7-1.02-1.068-1.56-1.34zM15.93 28.886c-7.14 0-12.957-5.817-12.957-12.957 0-7.14 5.817-12.956 12.957-12.956 7.14 0 12.956 5.817 12.956 12.956 0 7.14-5.816 12.957-12.956 12.957zm0-23.544C10.25 5.342 5.627 9.966 5.627 15.93c0 2.15.68 4.258 1.894 5.97L6.15 25.53l3.798-1.387A10.74 10.74 0 0 0 15.93 26.5c5.965 0 10.588-4.623 10.588-10.57S21.895 5.342 15.93 5.342z" />
      </svg>
    </a>
  );
};

export default FloatingWhatsApp;
