import { X } from 'lucide-react';
import { useState } from 'react';
import { Product } from '../lib/supabase';
import { useCart } from '../context/CartContext';

type Props = {
  product: Product;
  onClose: () => void;
  onSuccess: () => void;
};

export default function SizeModal({ product, onClose, onSuccess }: Props) {
  const [selected, setSelected] = useState('');
  const { addItem } = useCart();

  const handleAdd = () => {
    if (!selected) return;
    addItem(product, selected);
    onSuccess();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white w-full max-w-sm p-6 shadow-2xl animate-slide-up">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-serif text-lg text-gray-900">Choisir une taille</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <p className="text-sm text-gray-500 mb-5">{product.name}</p>
        <div className="grid grid-cols-5 gap-2 mb-6">
          {product.sizes.map(size => (
            <button
              key={size}
              onClick={() => setSelected(size)}
              className={`py-2 text-sm border transition-all ${
                selected === size
                  ? 'border-gray-900 bg-gray-900 text-white'
                  : 'border-gray-200 text-gray-700 hover:border-gray-400'
              }`}
            >
              {size}
            </button>
          ))}
        </div>
        <button
          onClick={handleAdd}
          disabled={!selected}
          className="w-full bg-gray-900 text-white py-3 text-sm tracking-widest uppercase hover:bg-rose-400 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Ajouter au panier
        </button>
      </div>
    </div>
  );
}
