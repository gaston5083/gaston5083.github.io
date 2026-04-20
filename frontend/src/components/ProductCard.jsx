import React from "react";
import { Plus } from "lucide-react";
import { useCart } from "../context/CartContext";
import { formatARS } from "../lib/api";
import { toast } from "sonner";

const ProductCard = ({ product, index = 0 }) => {
  const { addItem } = useCart();

  const handleAdd = () => {
    addItem(product, 1);
    toast.success("Añadido al carrito", {
      description: product.name,
    });
  };

  return (
    <div
      className="industrial-card group flex flex-col anim-fade-up"
      style={{ animationDelay: `${0.05 * index}s` }}
      data-testid={`product-card-${product.id}`}
    >
      <div className="relative overflow-hidden aspect-[4/3] bg-[#0A0A0A]">
        <img
          src={product.image_url}
          alt={product.name}
          className="w-full h-full object-cover opacity-85 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
          loading="lazy"
        />
        <div className="absolute top-3 left-3">
          <span className="font-mono-tech text-[10px] bg-black/80 border border-[#1F1F22] text-[#FACC15] px-2 py-1">
            {product.category}
          </span>
        </div>
      </div>

      <div className="flex-1 p-5 flex flex-col gap-3">
        <h3 className="font-heading font-bold uppercase text-white text-lg leading-tight tracking-tight" data-testid={`product-name-${product.id}`}>
          {product.name}
        </h3>
        <p className="text-[#A1A1AA] text-sm font-body line-clamp-2 flex-1">{product.description}</p>
        <div className="flex items-end justify-between pt-3 border-t border-[#1F1F22]">
          <div>
            <div className="font-mono-tech text-[10px] text-[#A1A1AA]">PRECIO</div>
            <div className="font-mono-tech text-lg text-[#06B6D4] font-semibold" data-testid={`product-price-${product.id}`}>
              {formatARS(product.price)}
            </div>
          </div>
          <button
            onClick={handleAdd}
            className="btn-yellow !px-4 !py-2 gap-2"
            data-testid={`add-to-cart-${product.id}`}
          >
            <Plus className="w-4 h-4" /> Añadir
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
