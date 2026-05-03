import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ShoppingBag,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

import { supabase, Product } from '../lib/supabase';
import { useCart } from '../context/CartContext';

type Page = 'home' | 'cart' | 'checkout' | 'product' | 'admin';

type Props = {
  productId: string;
  onNavigate: (page: Page, productId?: string) => void;
};

export default function ProductPage({ productId, onNavigate }: Props) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState('');
  const [imgIndex, setImgIndex] = useState(0);
  const [added, setAdded] = useState(false);

  const { addItem } = useCart();

  /* ================= LOAD PRODUCT ================= */
  useEffect(() => {
    if (!productId) return;

    setLoading(true);

    supabase
      .from('products')
      .select('*')
      .eq('id', productId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) {
          console.log(error);
          setProduct(null);
        } else {
          setProduct(data);
        }
        setLoading(false);
      });
  }, [productId]);

  /* ================= SAFE PRODUCT ================= */
  const getSafeProduct = () => {
    if (!product) return null;

    return {
      id: product.id,
      name: product.name,
      price: product.price,
      category: product.category,
      images: Array.isArray(product.images) ? product.images : [],
    };
  };

  /* ================= ADD TO CART ================= */
  const handleAdd = () => {
    if (!product || !selectedSize) return;

    const safeProduct = getSafeProduct();
    if (!safeProduct) return;

    addItem(safeProduct, selectedSize);

    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  /* ================= BUY NOW ================= */
  const handleBuyNow = () => {
    if (!product || !selectedSize) return;

    const safeProduct = getSafeProduct();
    if (!safeProduct) return;

    addItem(safeProduct, selectedSize);

    setTimeout(() => {
      onNavigate('cart');
    }, 100);
  };

  /* ================= LOADING ================= */
  if (loading) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-rose-300 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  /* ================= NOT FOUND ================= */
  if (!product) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 mb-4">Produit introuvable</p>
          <button
            onClick={() => onNavigate('home')}
            className="text-rose-400 hover:underline text-sm"
          >
            Retour à la boutique
          </button>
        </div>
      </div>
    );
  }

  const images = Array.isArray(product.images) ? product.images : [];

  return (
    <div className="pt-16 md:pt-20 min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 py-8">

        {/* BACK */}
        <button
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-700 mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour
        </button>

        <div className="grid lg:grid-cols-2 gap-12">

          {/* IMAGES */}
          <div>
            <div className="relative aspect-[3/4] bg-gray-50 overflow-hidden">
              <img
                src={images[imgIndex] || '/placeholder.jpg'}
                className="w-full h-full object-cover"
              />

              {/* NAV */}
              {images.length > 1 && (
                <>
                  <button
                    onClick={() =>
                      setImgIndex(i =>
                        (i - 1 + images.length) % images.length
                      )
                    }
                    className="absolute left-2 top-1/2 bg-white p-2"
                  >
                    <ChevronLeft />
                  </button>

                  <button
                    onClick={() =>
                      setImgIndex(i => (i + 1) % images.length)
                    }
                    className="absolute right-2 top-1/2 bg-white p-2"
                  >
                    <ChevronRight />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* DETAILS */}
          <div>
            <p className="text-xs text-gray-400 uppercase">
              {product.category}
            </p>

            <h1 className="text-3xl font-serif mb-4">
              {product.name}
            </h1>

            <p className="text-2xl text-rose-400 mb-6">
              {product.price} DA
            </p>

            <p className="text-gray-600 mb-6">
              {product.description}
            </p>

            {/* SIZE */}
            <div className="mb-6">
              <p className="text-sm mb-2">Taille</p>

              <div className="flex gap-2">
                {(product.sizes || []).map(size => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`px-3 py-2 border ${
                      selectedSize === size
                        ? 'bg-black text-white'
                        : ''
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* ADD */}
            <button
              onClick={handleAdd}
              disabled={!selectedSize}
              className="w-full bg-black text-white py-3 flex items-center justify-center gap-2 disabled:opacity-40"
            >
              <ShoppingBag />
              {added ? 'Ajouté !' : 'Ajouter au panier'}
            </button>

            {/* BUY NOW */}
            <button
              onClick={handleBuyNow}
              disabled={!selectedSize}
              className="w-full mt-3 border border-black py-3 disabled:opacity-40"
            >
              Commander maintenant
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}