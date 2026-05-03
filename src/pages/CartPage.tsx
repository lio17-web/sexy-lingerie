import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';

type Page = 'home' | 'cart' | 'checkout' | 'product' | 'admin';

type Props = {
  onNavigate: (page: Page, productId?: string) => void;
};

export default function CartPage({ onNavigate }: Props) {
  const { items, removeItem, updateQuantity, totalPrice, totalItems } = useCart();

  if (items.length === 0) {
    return (
      <div className="pt-16 md:pt-20 min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center py-16 px-4">
          <ShoppingBag className="w-16 h-16 text-gray-200 mx-auto mb-6" />
          <h2 className="font-serif text-2xl text-gray-800 mb-3">Votre panier est vide</h2>
          <p className="text-gray-400 mb-8 font-light">Découvrez notre collection et ajoutez vos pièces préférées.</p>
          <button
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-2 bg-gray-900 text-white px-8 py-3 text-sm tracking-widest uppercase hover:bg-rose-400 transition-colors"
          >
            Explorer la boutique
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-16 md:pt-20 min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-10">
          <h1 className="font-serif text-3xl md:text-4xl text-gray-900">Mon Panier</h1>
          <p className="text-gray-400 mt-1 font-light">{totalItems} article{totalItems > 1 ? 's' : ''}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map(({ product, size, quantity }) => (
              <div
                key={`${product.id}-${size}`}
                className="bg-white p-4 flex gap-4 shadow-sm"
              >
                <button onClick={() => onNavigate('product', product.id)} className="shrink-0">
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="w-24 h-32 object-cover"
                  />
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">{product.category}</p>
                      <h3 className="font-serif text-gray-900 text-lg leading-snug">{product.name}</h3>
                      <p className="text-sm text-gray-500 mt-1">Taille : <span className="font-medium text-gray-700">{size}</span></p>
                    </div>
                    <button
                      onClick={() => removeItem(product.id, size)}
                      className="text-gray-300 hover:text-red-400 transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center border border-gray-200">
                      <button
                        onClick={() => updateQuantity(product.id, size, quantity - 1)}
                        className="p-2 hover:bg-gray-50 transition-colors"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-10 text-center text-sm font-medium">{quantity}</span>
                      <button
                        onClick={() => updateQuantity(product.id, size, quantity + 1)}
                        className="p-2 hover:bg-gray-50 transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <p className="font-medium text-gray-900">{(product.price * quantity).toFixed(2)} DA</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white p-6 shadow-sm sticky top-24">
              <h2 className="font-serif text-xl text-gray-900 mb-6">Récapitulatif</h2>

              <div className="space-y-3 mb-6">
                {items.map(({ product, size, quantity }) => (
                  <div key={`${product.id}-${size}`} className="flex items-center justify-between text-sm">
                    <span className="text-gray-500 truncate mr-2">{product.name} ({size}) ×{quantity}</span>
                    <span className="text-gray-700 shrink-0">{(product.price * quantity).toFixed(2)} DA</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-100 pt-4 mb-6">
                <div className="flex justify-between font-medium text-lg">
                  <span className="text-gray-800">Total</span>
                  <span className="text-rose-400">{totalPrice.toFixed(2)} DA</span>
                </div>
                <p className="text-xs text-gray-400 mt-2">Livraison calculée à la commande</p>
              </div>

              <button
                onClick={() => onNavigate('checkout')}
                className="w-full bg-gray-900 text-white py-4 text-sm tracking-widest uppercase hover:bg-rose-400 transition-colors flex items-center justify-center gap-2"
              >
                Commander
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => onNavigate('home')}
                className="w-full mt-3 py-3 text-sm text-gray-500 hover:text-gray-800 transition-colors"
              >
                Continuer mes achats
              </button>

              <div className="mt-6 p-4 bg-rose-50 rounded-sm">
                <p className="text-xs text-rose-600 text-center font-medium tracking-wide">
                  Paiement à la livraison uniquement
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
