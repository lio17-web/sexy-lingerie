import { useState } from 'react';
import { ShoppingBag, Menu, X, Heart } from 'lucide-react';
import { useCart } from '../context/CartContext';

type Page = 'home' | 'cart' | 'checkout' | 'product' | 'admin';

type Props = {
  currentPage: Page;
  onNavigate: (page: Page, productId?: string) => void;
};

export default function Header({ currentPage, onNavigate }: Props) {
  const { totalItems } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: 'Accueil', page: 'home' as Page },
    { label: 'Collection', page: 'home' as Page },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-rose-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <button
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2 group"
          >
            <Heart className="w-5 h-5 text-rose-300 fill-rose-300 group-hover:text-rose-400 group-hover:fill-rose-400 transition-colors" />
            <span className="font-serif text-xl md:text-2xl tracking-widest text-gray-900">
              SEXY <span className="text-rose-300">LINGERIE</span>
            </span>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map(link => (
              <button
                key={link.label}
                onClick={() => onNavigate(link.page)}
                className="text-sm tracking-widest uppercase text-gray-600 hover:text-rose-400 transition-colors font-light"
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => onNavigate('cart')}
              className="relative p-2 hover:text-rose-400 transition-colors text-gray-700"
              aria-label="Panier"
            >
              <ShoppingBag className="w-5 h-5" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-rose-400 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-medium">
                  {totalItems > 9 ? '9+' : totalItems}
                </span>
              )}
            </button>

            {/* Mobile menu toggle */}
            <button
              className="md:hidden p-2 text-gray-700"
              onClick={() => setMobileOpen(o => !o)}
              aria-label="Menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-rose-100 px-4 pb-4 pt-2">
          {navLinks.map(link => (
            <button
              key={link.label}
              onClick={() => { onNavigate(link.page); setMobileOpen(false); }}
              className="block w-full text-left py-3 text-sm tracking-widest uppercase text-gray-600 hover:text-rose-400 transition-colors border-b border-rose-50 last:border-0"
            >
              {link.label}
            </button>
          ))}
        </div>
      )}
      <button onClick={() => onNavigate('admin')}>
  Admin
</button>
    </header>
  );
}
