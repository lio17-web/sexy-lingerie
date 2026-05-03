import { ShoppingBag, Eye } from 'lucide-react';
import { Product } from '../lib/supabase';

type Props = {
  product: Product;
  onView: (product: Product) => void;
  onAddToCart: (product: Product) => void;
};

export default function ProductCard({ product, onView, onAddToCart }: Props) {
  return (
    <div className="group relative bg-white">
      {/* Image */}
      <div className="relative overflow-hidden aspect-[3/4] bg-gray-50">
        <img
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        {product.badge && (
          <span className="absolute top-3 left-3 bg-white text-gray-800 text-xs tracking-widest uppercase px-3 py-1 font-medium shadow-sm">
            {product.badge}
          </span>
        )}
        {/* Overlay actions */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
          <button
            onClick={() => onView(product)}
            className="bg-white text-gray-900 p-3 hover:bg-rose-50 transition-colors shadow-md"
            aria-label="Voir le produit"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => onAddToCart(product)}
            className="bg-gray-900 text-white p-3 hover:bg-rose-400 transition-colors shadow-md"
            aria-label="Ajouter au panier"
          >
            <ShoppingBag className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="pt-4 pb-2">
        <p className="text-xs text-gray-400 tracking-widest uppercase mb-1">{product.category}</p>
        <h3 className="font-serif text-gray-900 text-lg leading-snug mb-2">{product.name}</h3>
        <p className="text-rose-400 font-medium text-base">{product.price.toFixed(2)} DA</p>
      </div>
    </div>
  );
}
