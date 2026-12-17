import { useState, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useFirebaseProducts from '@/hooks/useFirebaseProducts';
import useFirebaseCategories from '@/hooks/useFirebaseCategories';
import ProductCard from '@/components/product/ProductCard';
import { ShoppingBag } from 'lucide-react';
import { ProductCardSkeleton } from '@/components/ui/SkeletonLoaders';

export default function ShopByCategory() {
  const { products, loading } = useFirebaseProducts();
  const { categories } = useFirebaseCategories();
  const [activeCategory, setActiveCategory] = useState('all');
  const [visibleCount, setVisibleCount] = useState(12);
  const productsRef = useRef<HTMLDivElement>(null);

  const derivedCategories = useMemo(() => {
    if (categories && categories.length > 0) {
      return [{ id: 'all', name: 'All Categories', image: '/images/firecracker-hero.png', count: products.length }, ...categories];
    }
    const set = new Set<string>();
    products.forEach(p => p?.category && set.add(p.category));
    return [
      { id: 'all', name: 'All Categories', image: '/images/firecracker-hero.png', count: products.length },
      ...Array.from(set).map(c => ({ id: c, name: c, image: '', count: products.filter(p => p.category === c).length }))
    ];
  }, [products, categories]);

  const filteredProducts = useMemo(() => {
    if (activeCategory === 'all') return [...products];
    const selected = derivedCategories.find(c => c.id === activeCategory);
    if (!selected) return [...products];
    return products.filter(p => (p.category || '').toLowerCase() === selected.name.toLowerCase() || p.category === selected.id);
  }, [products, activeCategory, derivedCategories]);

  const paginated = filteredProducts.slice(0, visibleCount);

  return (
    <section className="pt-6 pb-2 bg-white">
      <div className="max-w-md md:max-w-7xl mx-auto px-3">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-black text-lg text-[#3E4A34] tracking-tight">Shop by Category</h3>
          <span className="text-[10px] uppercase tracking-widest text-[#7A8F63] font-bold">Catalogue</span>
        </div>

        {/* Category tiles */}
        <div className="mb-6 -mx-3 px-3">
          <div className="flex overflow-x-auto scroll-snap-x-mandatory gap-3 pb-4 hide-scrollbar pr-3">
            {derivedCategories.map((cat, i) => (
              <motion.div key={cat.id} whileTap={{ scale: 0.96 }}
                className={`flex-none w-[130px] scroll-snap-start bg-[#F4F6F1] rounded-[16px] shadow-sm border cursor-pointer overflow-hidden transition-all flex flex-col ${activeCategory === cat.id ? 'border-[#7A8F63] ring-1 ring-[#7A8F63] shadow-md' : 'border-[#DDE5D3]/40'}`}
                onClick={() => { setActiveCategory(cat.id); setVisibleCount(12); if (window.innerWidth < 768) setTimeout(() => productsRef.current?.scrollIntoView({ behavior: 'smooth' }), 100); }}
              >
                <div className="h-[130px] w-full overflow-hidden relative border-b border-[#DDE5D3]/30">
                  {cat.image ? <img src={cat.image} alt={cat.name} className="w-full h-full object-cover mix-blend-multiply" loading={i < 4 ? 'eager' : 'lazy'} /> : <div className="w-full h-full flex items-center justify-center"><span className="text-[#3E4A34]/40 text-sm font-serif">{cat.name}</span></div>}
                </div>
                <div className="p-3 flex flex-col flex-grow bg-white items-center justify-center text-center">
                  <h3 className="font-bold text-[11px] text-[#3E4A34] leading-tight line-clamp-1">{cat.name}</h3>
                  <div className="mt-1">
                    <div className={`text-[9px] font-bold tracking-wider px-2 py-0.5 rounded ${activeCategory === cat.id ? 'bg-[#3E4A34] text-white' : 'text-[#7A8F63] bg-[#F4F6F1]'}`}>
                      {activeCategory === cat.id ? 'VIEWING' : 'SELECT'}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Product grid */}
        <div ref={productsRef} className="scroll-mt-24">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-sm text-[#3E4A34]">{derivedCategories.find(c => c.id === activeCategory)?.name || 'Products'}</h3>
            <span className="text-xs text-[#3E4A34]/50 font-medium bg-[#F4F6F1] px-2 py-0.5 rounded">{loading ? '...' : `${filteredProducts.length} items`}</span>
          </div>
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2 md:gap-4">
              {[...Array(6)].map((_, i) => <ProductCardSkeleton key={i} />)}
            </div>
          ) : (
            <>
              <motion.div layout className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2 md:gap-4">
                <AnimatePresence>{paginated.map((product, i) => <ProductCard key={product.id} product={product} index={i} />)}</AnimatePresence>
              </motion.div>
              {filteredProducts.length === 0 && (
                <div className="text-center py-10 bg-[#F4F6F1] rounded-xl border border-[#DDE5D3]/50 mt-2">
                  <p className="font-medium text-sm text-[#3E4A34] mb-2">No products found.</p>
                  <button onClick={() => setActiveCategory('all')} className="text-xs text-[#7A8F63] font-bold hover:underline">VIEW ALL</button>
                </div>
              )}
              {visibleCount < filteredProducts.length && (
                <div className="mt-12 text-center">
                  <button onClick={() => setVisibleCount(p => p + 12)} className="px-8 py-3.5 bg-[#7A8F63] border border-[#7A8F63] text-white rounded-full text-sm font-semibold tracking-wider uppercase hover:bg-[#3E4A34] hover:border-[#3E4A34] transition-all shadow-md active:scale-95">Load More Products</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
