import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { Link } from 'wouter';
import { motion } from 'framer-motion';
import useFirebaseCategories from '@/hooks/useFirebaseCategories';
import { Tag, ArrowRight, Loader2 } from 'lucide-react';

export default function Collections() {
  const { categories, loading } = useFirebaseCategories();

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#F4F6F1]">
      <Navbar />
      <main className="flex-1 pt-32 pb-24">
        <div className="container mx-auto px-4 md:px-8">

          {/* Header */}
          <div className="text-center mb-20 max-w-2xl mx-auto">
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-[10px] tracking-[0.4em] uppercase text-[#7A8F63] mb-4 font-bold"
            >
              Browse by Category
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="font-serif text-4xl md:text-5xl text-[#3E4A34] mb-6"
            >
              Our Collections
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-[#3E4A34]/60 leading-relaxed"
            >
              Explore our curated range of premium firecrackers — from classic flower pots and sparklers to sky-high rockets and grand displays.
            </motion.p>
          </div>

          {/* Loading */}
          {loading && (
            <div className="flex items-center justify-center py-24">
              <Loader2 className="w-8 h-8 text-[#7A8F63] animate-spin" />
            </div>
          )}

          {/* Empty */}
          {!loading && categories.length === 0 && (
            <div className="text-center py-24">
              <div className="w-20 h-20 bg-[#DDE5D3] rounded-full flex items-center justify-center mx-auto mb-6">
                <Tag className="w-10 h-10 text-[#3E4A34]/30" />
              </div>
              <h2 className="font-serif text-2xl text-[#3E4A34] mb-3">No categories yet</h2>
              <p className="text-[#3E4A34]/50 text-sm">Categories will appear here once added from the admin panel.</p>
            </div>
          )}

          {/* Alternating Layout */}
          {!loading && categories.length > 0 && (
            <div className="divide-y divide-[#DDE5D3]/60">
              {categories.map((category, index) => (
                <motion.div
                  key={category.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.6 }}
                  className={`flex flex-col ${index % 2 !== 0 ? 'md:flex-row-reverse' : 'md:flex-row'} items-center gap-6 md:gap-14 py-10 md:py-16`}
                >
                  {/* Image */}
                  <div className="w-full md:w-1/2 aspect-[4/5] relative group overflow-hidden rounded-2xl shadow-xl bg-[#DDE5D3]">
                    <Link href={`/shop?category=${encodeURIComponent(category.name)}`}>
                      {category.image ? (
                        <img
                          src={category.image}
                          alt={category.name}
                          className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-[#DDE5D3]">
                          <Tag className="w-16 h-16 text-[#7A8F63]/40" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-500" />
                    </Link>
                  </div>

                  {/* Text */}
                  <div className="w-full md:w-1/2 text-center md:text-left px-4">
                    <span className="text-[10px] tracking-[0.35em] uppercase text-[#7A8F63] mb-4 block font-bold">
                      Category {String(index + 1).padStart(2, '0')}
                    </span>
                    <h2 className="font-serif text-3xl md:text-4xl mb-5 text-[#3E4A34]">{category.name}</h2>
                    {category.description && (
                      <p className="text-[#3E4A34]/60 mb-8 leading-relaxed max-w-md mx-auto md:mx-0">
                        {category.description}
                      </p>
                    )}
                    {category.count != null && category.count > 0 && (
                      <p className="text-xs text-[#3E4A34]/40 uppercase tracking-widest mb-8">
                        {category.count} products available
                      </p>
                    )}
                    <Link
                      href={`/shop?category=${encodeURIComponent(category.name)}`}
                      className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#3E4A34] text-white rounded-xl text-sm tracking-widest uppercase hover:bg-[#7A8F63] transition-all shadow-md group"
                    >
                      Shop {category.name}
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {/* CTA */}
          {!loading && categories.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mt-32 text-center"
            >
              <div className="bg-[#3E4A34] rounded-2xl p-12 max-w-2xl mx-auto">
                <h3 className="font-serif text-3xl text-white mb-4">Can't find what you need?</h3>
                <p className="text-white/60 mb-8 leading-relaxed">Browse our complete collection and filter by price, type, and more.</p>
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 px-10 py-4 bg-amber-400 text-[#3E4A34] rounded-xl font-bold text-sm tracking-widest uppercase hover:bg-amber-300 transition-all"
                >
                  Shop All Products <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          )}

        </div>
      </main>
      <Footer />
    </div>
  );
}
