import { Heart, Instagram, Facebook } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-gray-950 text-gray-400 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Heart className="w-4 h-4 text-rose-300 fill-rose-300" />
              <span className="font-serif text-lg tracking-widest text-white">
                SEXY <span className="text-rose-300">LINGERIE</span>
              </span>
            </div>
            <p className="text-sm leading-relaxed text-gray-500 font-light">
              L'art de vous habiller avec élégance et sensualité. Des pièces conçues pour sublimer chaque silhouette.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-white text-xs tracking-widest uppercase mb-4 font-medium">Navigation</h4>
            <ul className="space-y-3 text-sm font-light">
              {['Accueil', 'Nouvelle Collection', 'Ensembles', 'Bodies', 'Corsets'].map(item => (
                <li key={item}>
                  <a href="#" className="hover:text-rose-300 transition-colors">{item}</a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white text-xs tracking-widest uppercase mb-4 font-medium">Contact</h4>
            <ul className="space-y-3 text-sm font-light">
              <li>contact@sexylingerie.dz</li>
              <li>+213 XX XX XX XX</li>
              <li className="flex items-center gap-3 pt-2">
                <a href="#" className="hover:text-rose-300 transition-colors"><Instagram className="w-4 h-4" /></a>
                <a href="#" className="hover:text-rose-300 transition-colors"><Facebook className="w-4 h-4" /></a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-600">
          <p>© 2026 Sexy Lingerie. Tous droits réservés.</p>
          <p>Livraison partout en Algérie · Paiement à la livraison</p>
        </div>
      </div>
    </footer>
  );
}
