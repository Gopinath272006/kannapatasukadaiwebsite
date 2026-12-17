import { useState } from 'react';
import { useRoute, Link } from 'wouter';
import { Heart, ShoppingBag, Star, ChevronRight, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import useFirebaseProducts from '@/hooks/useFirebaseProducts';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import ProductCard from '@/components/product/ProductCard';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

export default function ProductDetail() {
  const [, paramsPlural] = useRoute('/products/:id');
  const [, paramsSingular] = useRoute('/product/:id');
  const id = paramsPlural?.id || paramsSingular?.id || '';

  const { products, loading } = useFirebaseProducts();
  const product = products.find(p => p.id === id);
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const [selectedSize, setSelectedSize] = useState('');
  const [added, setAdded] = useState(false);

  const related = products.filter(p => p.id !== id && p.category === product?.category).slice(0, 4);

  // Set initial size when product loads
  const sizes = product?.sizes?.length ? product.sizes : product?.variants?.length ? product.variants : [];
  if (product && !selectedSize && sizes.length > 0) {
    setTimeout(() => setSelectedSize(sizes[0]), 0);
  }

  const handleAddToCart = () => {
    if (!product) return;
    const image = product.image || (product.images && product.images[0]) || '';
    addToCart({
      productId: product.id,
      name: product.name,
      price: product.price,
      image,
      color: '',
      size: selectedSize || sizes[0] || 'One Size',
      quantity: 1,
      rating: product.rating,
      reviews: product.reviews || product.reviewCount || 0,
      originalPrice: product.originalPrice,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  // ── Skeleton Loading ─────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-[100dvh] flex flex-col bg-[#F4F6F1]">
        <Navbar />
        <div className="flex-1 pt-28">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 mb-20">
              <div className="aspect-square rounded-2xl bg-[#DDE5D3] animate-pulse" />
              <div className="space-y-4">
                <div className="h-6 bg-[#DDE5D3] rounded w-1/3 animate-pulse" />
                <div className="h-10 bg-[#DDE5D3] rounded w-2/3 animate-pulse" />
                <div className="h-4 bg-[#DDE5D3] rounded w-1/2 animate-pulse" />
                <div className="h-20 bg-[#DDE5D3] rounded animate-pulse mt-8" />
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // ── Not Found ────────────────────────────────────────────────────
  if (!product) {
    return (
      <div className="min-h-[100dvh] flex flex-col bg-[#F4F6F1]">
        <Navbar />
        <div className="flex-1 flex items-center justify-center text-center px-6">
          <div>
            <h1 className="font-serif text-3xl text-[#3E4A34] mb-4">Product not found</h1>
            <Link href="/shop">
              <button className="text-[#7A8F63] hover:underline text-sm">Browse all products</button>
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const image = product.image || (product.images && product.images[0]) || '';

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#F4F6F1]">
      <Navbar />
      <main className="flex-1 pt-28">
        {/* Exact Style 4 container */}
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-10">

          {/* Breadcrumb — exact Style 4 */}
          <nav className="flex items-center gap-2 text-xs text-[#3E4A34]/50 mb-10">
            <Link href="/"><span className="hover:text-[#7A8F63] cursor-pointer transition-colors">Home</span></Link>
            <ChevronRight className="h-3 w-3" />
            <Link href="/shop"><span className="hover:text-[#7A8F63] cursor-pointer transition-colors">Shop</span></Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-[#3E4A34]">{product.name}</span>
          </nav>

          {/* 2-col grid — exact Style 4 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 mb-20">

            {/* Image — exact Style 4: aspect-square rounded-2xl */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="aspect-square rounded-2xl overflow-hidden bg-white"
            >
              <img
                src={image}
                alt={product.name}
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
            </motion.div>

            {/* Details — exact Style 4 */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
            >
              {/* Badge — rounded-full */}
              {product.badge && (
                <div className="inline-block px-3 py-1 bg-[#7A8F63] text-white text-[10px] tracking-widest rounded-full mb-4 uppercase">
                  {product.badge}
                </div>
              )}

              {/* Brand + Name + Weight */}
              <div className="text-[10px] tracking-[0.2em] uppercase text-[#3E4A34]/50 mb-2">
                {product.brand || 'KANNAN PATTASU KADAI'}
              </div>
              <h1 className="font-serif text-4xl md:text-5xl text-[#3E4A34] mb-2">{product.name}</h1>
              {product.weight && (
                <div className="text-sm text-[#3E4A34]/50 mb-4">{product.weight}</div>
              )}

              {/* Star Rating — exact Style 4 Star icons */}
              <div className="flex items-center gap-2 mb-6">
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${i < Math.floor(product.rating || 0) ? 'fill-[#C8927D] text-[#C8927D]' : 'text-[#DDE5D3]'}`}
                    />
                  ))}
                </div>
                <span className="text-sm text-[#3E4A34]/50">
                  {product.rating || 0} ({product.reviewCount || product.reviews || 0} reviews)
                </span>
              </div>

              {/* Description */}
              <p className="text-[#3E4A34]/60 text-sm leading-relaxed mb-8">{product.description}</p>

              {/* Price — exact Style 4 */}
              <div className="flex items-center gap-3 mb-8">
                <span className="font-serif text-4xl text-[#3E4A34]">
                  ₹{(Number(product.price) || 0).toFixed(2)}
                </span>
                {product.originalPrice && Number(product.originalPrice) > Number(product.price) && (
                  <span className="text-xl text-[#3E4A34]/40 line-through">
                    ₹{Number(product.originalPrice).toFixed(2)}
                  </span>
                )}
              </div>

              {/* Variants / Sizes — exact Style 4 rounded-xl buttons */}
              {sizes.length > 0 && (
                <div className="mb-8">
                  <div className="text-xs text-[#3E4A34]/50 uppercase tracking-wider mb-3">Size / Pack</div>
                  <div className="flex flex-wrap gap-2">
                    {sizes.map(v => (
                      <button
                        key={v}
                        onClick={() => setSelectedSize(v)}
                        className={`px-5 py-2.5 rounded-xl text-sm border transition-all ${
                          selectedSize === v
                            ? 'border-[#7A8F63] bg-[#7A8F63] text-white'
                            : 'border-[#DDE5D3] text-[#3E4A34] hover:border-[#7A8F63]'
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Colors */}
              {product.colors && product.colors.length > 0 && (
                <div className="mb-8">
                  <div className="text-xs text-[#3E4A34]/50 uppercase tracking-wider mb-3">Colour</div>
                  <div className="flex flex-wrap gap-2">
                    {product.colors.map(c => (
                      <div
                        key={c}
                        title={c}
                        className="w-7 h-7 rounded-full border-2 border-[#DDE5D3] cursor-pointer"
                        style={{ backgroundColor: c.startsWith('#') ? c : undefined }}
                      >
                        {!c.startsWith('#') && (
                          <span className="text-[9px] flex items-center justify-center h-full text-[#3E4A34]">{c.slice(0, 2)}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* CTAs — exact Style 4 rounded-xl */}
              <div className="flex gap-4 mb-8">
                <button
                  onClick={handleAddToCart}
                  disabled={product.inStock === false}
                  className={`flex-[2.5] flex items-center justify-center gap-2 py-4 rounded-xl text-sm font-medium transition-all disabled:opacity-50 ${
                    added
                      ? 'bg-green-600 text-white'
                      : 'bg-[#7A8F63] text-white hover:bg-[#3E4A34]'
                  }`}
                >
                  {added
                    ? <><Check className="h-4 w-4" /> Added to Cart</>
                    : <><ShoppingBag className="h-4 w-4" /> Add to Cart</>
                  }
                </button>
                <button
                  onClick={() => toggleWishlist(product.id)}
                  className={`flex-1 flex items-center justify-center gap-2 py-4 border rounded-xl text-sm font-medium transition-all ${
                    isInWishlist(product.id)
                      ? 'border-[#7A8F63] bg-[#7A8F63]/5 text-[#7A8F63]'
                      : 'border-[#DDE5D3] text-[#3E4A34] hover:border-[#7A8F63]'
                  }`}
                >
                  <Heart className={`h-4 w-4 transition-colors ${isInWishlist(product.id) ? 'fill-red-400 text-red-400' : ''}`} />
                  <span className="hidden sm:inline">
                    {isInWishlist(product.id) ? 'Wishlisted' : 'Wishlist'}
                  </span>
                </button>
              </div>

              {/* Accordion — exact Style 4 border structure */}
              <Accordion type="single" collapsible className="border-t border-[#DDE5D3]">
                {[
                  { title: 'Description', content: product.description },
                  { title: 'Material & Material', content: product.material || product.ingredients },
                  { title: 'Fit & Care', content: product.fit || product.servingSuggestion },
                  { title: 'Care Instructions', content: product.allergenInfo },
                  { title: 'Shipping & Returns', content: `Free delivery on orders over ₹2,000. Returns accepted within 7 days of delivery.` },
                ]
                  .filter(item => item.content)
                  .map(item => (
                    <AccordionItem key={item.title} value={item.title} className="border-b border-[#DDE5D3]">
                      <AccordionTrigger className="text-sm text-[#3E4A34] py-4 hover:text-[#7A8F63] hover:no-underline">
                        {item.title}
                      </AccordionTrigger>
                      <AccordionContent className="text-sm text-[#3E4A34]/60 pb-4 leading-relaxed">
                        {item.content || '—'}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
              </Accordion>
            </motion.div>
          </div>

          {/* Related Products — exact Style 4 */}
          {related.length > 0 && (
            <section>
              <h2 className="font-serif text-2xl text-[#3E4A34] mb-8">You May Also Like</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
                {related.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
