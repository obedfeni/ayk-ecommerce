import { useState, useCallback } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { motion } from 'framer-motion';
import { BackgroundEffects } from '@/components/layout/BackgroundEffects';
import { ProductGrid } from '@/components/product/ProductGrid';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { LoginForm } from '@/components/admin/LoginForm';
import { Dashboard } from '@/components/admin/Dashboard';
import { Button } from '@/components/ui/Button';
import { useProducts } from '@/hooks/useProducts';
import { COLORS, FONTS, BUSINESS } from '@/lib/constants';
import type { Product } from '@/types';

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 2, staleTime: 5 * 60 * 1000 } } });

function StoreFront() {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [adminMode, setAdminMode] = useState(() => !!localStorage.getItem('ayk_token'));
  const [search, setSearch] = useState('');
  const { data, isLoading, error } = useProducts();

  const products: Product[] = data?.data || [];
  const filtered = search ? products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.category?.toLowerCase().includes(search.toLowerCase())) : products;

  const handleOrder = useCallback((product: Product) => {
    setSelectedProduct(product);
    setCartOpen(true);
  }, []);

  const isAdminUrl = new URLSearchParams(window.location.search).has('admin');

  if (isAdminUrl && showAdmin && !adminMode) return <LoginForm onCancel={() => setShowAdmin(false)} />;
  if (adminMode) return <Dashboard onLogout={() => setAdminMode(false)} />;

  return (
    <div className="min-h-screen relative" style={{ background: COLORS.bg }}>
      <BackgroundEffects />

      {/* Header */}
      <header className="relative z-10 border-b bg-white/80 backdrop-blur-md sticky top-0" style={{ borderColor: COLORS.border }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20">
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
              <h1 className="text-2xl md:text-3xl font-bold" style={{ fontFamily: FONTS.serif, color: COLORS.text }}>
                <span style={{ color: COLORS.primary }}>AYK</span> Jewelry
              </h1>
              <p className="text-xs" style={{ color: COLORS.textMuted }}>Premium Collection</p>
            </motion.div>
            <div className="flex items-center gap-3">
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search jewelry…" className="hidden md:block px-4 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-ayk-primary/30" style={{ borderColor: COLORS.border }} />
              {isAdminUrl && <Button variant="ghost" size="sm" onClick={() => setShowAdmin(true)} style={{ color: COLORS.textMuted }}>Admin</Button>}
            </div>
          </div>
          <div className="md:hidden pb-3">
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search jewelry…" className="w-full px-4 py-2 rounded-xl border text-sm focus:outline-none" style={{ borderColor: COLORS.border }} />
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative z-10 py-12 md:py-20 text-center px-4">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <p className="text-sm font-semibold uppercase tracking-widest mb-3" style={{ color: COLORS.primary }}>✨ Premium Jewelry Collection</p>
          <h2 className="text-4xl md:text-6xl font-bold mb-4 leading-tight" style={{ fontFamily: FONTS.serif, color: COLORS.text }}>
            Crafted for<br /><span style={{ color: COLORS.primary }}>Every Moment</span>
          </h2>
          <p className="text-lg max-w-xl mx-auto" style={{ color: COLORS.textSoft }}>Discover our exquisite collection of fine jewelry, crafted with passion.</p>
        </motion.div>
      </section>

      {/* Products */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 lg:gap-8">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="rounded-[20px] bg-white border animate-pulse" style={{ borderColor: COLORS.border }}>
                <div className="aspect-square bg-gray-100 rounded-t-[20px]" />
                <div className="p-5 space-y-3"><div className="h-4 bg-gray-100 rounded" /><div className="h-4 bg-gray-100 rounded w-2/3" /><div className="h-10 bg-gray-100 rounded-xl mt-4" /></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-20"><p className="text-red-600">Failed to load products. Please try again.</p></div>
        ) : (
          <ProductGrid products={filtered} onOrder={handleOrder} />
        )}
      </main>

      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} selectedProduct={selectedProduct} onClearSelection={() => setSelectedProduct(null)} />
      <Toaster position="top-right" />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <StoreFront />
    </QueryClientProvider>
  );
}
