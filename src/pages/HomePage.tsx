import { useEffect, useState } from 'react';
import { ArrowRight, Sparkles, Truck, Shield, RefreshCw } from 'lucide-react';
import { supabase, Product } from '../lib/supabase';
import ProductCard from '../components/ProductCard';
import SizeModal from '../components/SizeModal';
 // 👇 Ajoutez cet import en haut du fichier
import heroBg from '../assets/bg.jpg';
      // 👇 Ajoutez cet import en haut du fichier (avec celui du hero)
import deliveryBg from '../assets/DD.jpg'; // ← remplacez par le vrai nom
type Page = 'home' | 'cart' | 'checkout' | 'product' | 'admin';

type Props = {
  onNavigate: (page: Page, productId?: string) => void;
};

export default function HomePage({ onNavigate }: Props) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [sizeModalProduct, setSizeModalProduct] = useState<Product | null>(null);
  const [addedToCart, setAddedToCart] = useState(false);

  useEffect(() => {
    supabase.from('products').select('*').order('created_at').then(({ data }) => {
      if (data) setProducts(data);
      setLoading(false);
    });
  }, []);

  return (
    <div className="pt-16 md:pt-20">
      {/* Hero */}
     

// --- Dans le JSX ---
<section className="relative min-h-[90vh] flex items-center overflow-hidden bg-gray-950">
  <div
    className="absolute inset-0 bg-cover bg-center opacity-40"
    style={{ backgroundImage: `url(${heroBg})` }}   // ← template literal, pas de guillemets imbriqués
  />
  <div className="absolute inset-0 bg-gradient-to-r from-gray-950 via-gray-950/80 to-transparent" />
  <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
    <div className="max-w-xl">
      <p className="text-rose-300 text-xs tracking-[0.3em] uppercase mb-4 font-light">
        Nouvelle Collection 2026
      </p>
      <h1 className="font-serif text-5xl md:text-7xl text-white leading-tight mb-6">
        L'Art de la<br />
        <span className="text-rose-300">Séduction</span>
      </h1>
      <p className="text-gray-300 text-lg leading-relaxed mb-8 font-light">
        Des pièces conçues pour sublimer votre silhouette et révéler votre féminité avec élégance.
      </p>
      <button
        onClick={() => {
          document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
        }}
        className="inline-flex items-center gap-3 bg-rose-300 text-white px-8 py-4 text-sm tracking-widest uppercase hover:bg-rose-400 transition-colors"
      >
        Découvrir la collection
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  </div>
  <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-yellow-400/40 to-transparent" />
</section>
      {/* Features bar */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-gray-100">
            {[
              { icon: Truck, label: 'Livraison rapide', sub: 'Partout en Algérie' },
              { icon: Shield, label: 'Paiement sécurisé', sub: 'À la livraison' },
              { icon: RefreshCw, label: 'Retours gratuits', sub: 'Sous 14 jours' },
              { icon: Sparkles, label: 'Qualité premium', sub: 'Matières nobles' },
            ].map(({ icon: Icon, label, sub }) => (
              <div key={label} className="flex flex-col md:flex-row items-center gap-3 py-5 px-4 text-center md:text-left">
                <Icon className="w-5 h-5 text-rose-300 shrink-0" />
                <div>
                  <p className="text-xs font-medium text-gray-800 tracking-wide">{label}</p>
                  <p className="text-xs text-gray-400">{sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Collection */}
      <section id="collection" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <p className="text-rose-300 text-xs tracking-[0.3em] uppercase mb-3">Exclusivités</p>
            <h2 className="font-serif text-4xl md:text-5xl text-gray-900">Notre Collection</h2>
            <div className="mt-4 flex items-center justify-center gap-4">
              <div className="h-px w-16 bg-gray-300" />
              <div className="w-1.5 h-1.5 rounded-full bg-rose-300" />
              <div className="h-px w-16 bg-gray-300" />
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="aspect-[3/4] bg-gray-200 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6 lg:gap-8">
              {products.map(product => (
  <ProductCard
    key={product.id}
    product={product}
    onView={(p) => onNavigate('product', p.id)}
    onAddToCart={(p) => setSizeModalProduct(p)}
  />
))}
            </div>
          )}
        </div>
      </section>

      {/* Banner */}


<section className="relative py-24 overflow-hidden bg-gray-900">
  <div
    className="absolute inset-0 bg-cover bg-center opacity-20"
    style={{ backgroundImage: `url(${deliveryBg})` }}
  />
  <div className="relative z-10 max-w-3xl mx-auto text-center px-4">
    <p className="text-yellow-400/80 text-xs tracking-[0.4em] uppercase mb-4">Livraison en Algérie</p>
    <h2 className="font-serif text-4xl md:text-5xl text-white mb-6 leading-tight">
      Commandez en toute confiance,<br />
      <span className="text-rose-300">payez à la livraison</span>
    </h2>
    <p className="text-gray-400 text-lg font-light">
      Pas besoin de carte bancaire. Recevez votre commande et réglez en cash à la livraison.
    </p>
  </div>
</section>
      {/* Toast */}
      {addedToCart && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-gray-900 text-white px-6 py-3 text-sm tracking-wide shadow-xl animate-fade-in">
          Article ajouté au panier
        </div>
      )}

      {sizeModalProduct && (
        <SizeModal
          product={sizeModalProduct}
          onClose={() => setSizeModalProduct(null)}
          onSuccess={() => {
            setAddedToCart(true);
            setTimeout(() => setAddedToCart(false), 2500);
          }}
        />
      )}
    </div>
  );
}
