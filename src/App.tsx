import { useState } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';

import HomePage from './pages/HomePage';
import ProductPage from './pages/ProductPage';
import CheckoutPage from './pages/CheckoutPage';
import AdminPage from './pages/AdminPage';

type Page = 'home' | 'product' | 'cart' | 'checkout' | 'admin';

export default function App() {
  const [page, setPage] = useState<Page>('home');
  const [productId, setProductId] = useState<string | null>(null);

  const onNavigate = (newPage: Page, id?: string) => {
    setPage(newPage);

    if (newPage === 'product' && id) {
      setProductId(id);
    }

    // reset productId si on quitte product page
    if (newPage !== 'product') {
      setProductId(null);
    }
  };

  return (
    <>
      <Header onNavigate={onNavigate} />

      <main>
        {page === 'home' && (
          <HomePage onNavigate={onNavigate} />
        )}

        {page === 'product' && productId && (
          <ProductPage
            productId={productId}
            onNavigate={onNavigate}
          />
        )}

        {page === 'cart' && (
          <CheckoutPage onNavigate={onNavigate} />
        )}

        {page === 'checkout' && (
          <CheckoutPage onNavigate={onNavigate} />
        )}

        {page === 'admin' && (
          <AdminPage onNavigate={onNavigate} />
        )}
      </main>

      <Footer />
    </>
  );
}