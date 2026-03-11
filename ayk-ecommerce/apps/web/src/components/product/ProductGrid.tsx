import { ProductCard } from './ProductCard';
import type { Product } from '@/types';

interface ProductGridProps {
  products: Product[];
  onOrder: (product: Product) => void;
}

export function ProductGrid({ products, onOrder }: ProductGridProps) {
  if (!products.length) {
    return (
      <div className="text-center py-20">
        <div className="text-6xl mb-4 opacity-50">💎</div>
        <h3 className="text-xl font-semibold text-ayk-text">No products found</h3>
        <p className="text-ayk-text-soft mt-2">New arrivals coming soon!</p>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 lg:gap-8">
      {products.map((p, i) => <ProductCard key={p.id} product={p} onOrder={onOrder} index={i} />)}
    </div>
  );
}
