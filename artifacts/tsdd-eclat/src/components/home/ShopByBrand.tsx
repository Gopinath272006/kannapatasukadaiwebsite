import { useState, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useFirebaseProducts from '@/hooks/useFirebaseProducts';
import useFirebaseBrands from '@/hooks/useFirebaseBrands';
import ProductCard from '@/components/product/ProductCard';
import { ShoppingBag } from 'lucide-react';
import { ProductCardSkeleton } from '@/components/ui/SkeletonLoaders';

export default function ShopByBrand() {
  const { products, loading } = useFirebaseProducts();
  const { brands } = useFirebaseBrands();
  const [activeBrand, setActiveBrand] = useState('all');
  const [visibleCount, setVisibleCount] = useState(12);
  const ref = useRef<HTMLDivElement>(null);

  const derivedBrands = [{ id: 'all', name: 'All Brands', image: '/images/firecracker-hero.png', tagline: 'Explore all' }, ...brands];

  const filtered = useMemo(() => {
    if (activeBrand === 'all') return [...products];
    const selected = derivedBrands.find(b => b.id === activeBrand);
    if (!selected) return [...products];
    return products.filter(p => (p.brand || '').toLowerCase() === selected.name.toLowerCase() || p.brand === selected.id);
  }, [products, activeBrand, derivedBrands]);

  const paginated = filtered.slice(0, visibleCount);
  if (brands.length === 0) return null;

  return (
    <section className="pt-6 pb-2 bg-white">
      <div className="max-w-md md:max-w-7xl mx-auto px-3">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-black text-lg text-[#3E4A34] tracking-tight">Shop by Brand</h3>
          <span className="text-[10px] uppercase tracking-widest text-[#7A8F63] font-bold">Our Family</span>
        </div>
        <div className="mb-6 -mx-3 px-3">
          <div className="flex overflow-x-auto scroll-snap-x-mandatory gap-3 pb-4 hide-scrollbar pr-3">
            {derivedBrands.map((brand, i) => (
              <motion.div key={brand.id} whileTap={{ scale: 0.96 }}
                className={`flex-none w-[130px] scroll-snap-start bg-[#F4F6F1] rounded-[16px] shadow-sm border cursor-pointer overflow-hidden transition-all flex flex-col ${activeBrand === brand.id ? 'border-[#7A8F63] ring-1 ring-[#7A8F63] shadow-md' : 'border-[#DDE5D3]/40'}`}
                onClick={() => { setActiveBrand(brand.id); setVisibleCount(12); if (window.innerWidth < 768) setTimeout(() => ref.current?.scrollIntoView({ behavior: 'smooth' }), 100); }}
              >
                <div className="h-[130px] w-full bg-white overflow-hidden flex items-center justify-center p-4 border-b border-[#DDE5D3]/30 relative">
                  {brand.image ? <img src={brand.image} alt={brand.name} className="max-w-full max-h-full object-contain" loading={i < 4 ? 'eager' : 'lazy'} /> : <span className="text-[#3E4A34]/40 text-sm font-serif">{brand.name}</span>}
                </div>
                <div className="p-3 flex flex-col flex-grow bg-white items-center justify-center text-center">
                  <h3 className="font-bold text-[11px] text-[#3E4A34] leading-tight line-clamp-1">{brand.name}</h3>
                  <div className="mt-1">
                    <div className={`text-[9px] font-bold tracking-wider px-2 py-0.5 rounded ${activeBrand === brand.id ? 'bg-[#3E4A34] text-white' : 'text-[#7A8F63] bg-[#F4F6F1]'}`}>
                      {activeBrand === brand.id ? 'VIEWING' : 'SELECT'}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
        <div ref={ref} className="scroll-mt-24">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-sm text-[#3E4A34]">{derivedBrands.find(b => b.id === activeBrand)?.name || 'Products'}</h3>
            <span className="text-xs text-[#3E4A34]/50 font-medium bg-[#F4F6F1] px-2 py-0.5 rounded">{loading ? '...' : `${filtered.length} items`}</span>
          </div>
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2 md:gap-4">
              {[...Array(6)].map((_, i) => <ProductCardSkeleton key={i} />)}
            </div>
          ) : (
            <>
              <motion.div layout className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2 md:gap-4">
                <AnimatePresence>{paginated.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}</AnimatePresence>
              </motion.div>
              {filtered.length === 0 && (
                <div className="text-center py-10 bg-[#F4F6F1] rounded-xl border border-[#DDE5D3]/50 mt-2">
                  <p className="font-medium text-sm text-[#3E4A34] mb-2">No products found for this brand.</p>
                  <button onClick={() => setActiveBrand('all')} className="text-xs text-[#7A8F63] font-bold hover:underline">VIEW ALL BRANDS</button>
                </div>
              )}
              {visibleCount < filtered.length && (
                <div className="mt-6 text-center">
                  <button onClick={() => setVisibleCount(p => p + 12)} className="px-6 py-2.5 bg-[#F4F6F1] text-[#3E4A34] border border-[#DDE5D3] rounded-full text-[10px] font-bold tracking-wider uppercase hover:bg-[#DDE5D3]/50 transition-all shadow-sm active:scale-95">Load More</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
