import { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { Search, Heart, ShoppingBag, ChevronDown } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { collections } from '@/data/collections';
import { motion, AnimatePresence } from 'framer-motion';
import CartDrawer from './CartDrawer';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMegaMenuOpen, setIsMegaMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { cartCount, setIsCartOpen } = useCart();
  const { items: wishlistItems } = useWishlist();
  const [location] = useLocation();

  const isHome = location === '/';

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navClass = `fixed top-0 w-full z-50 transition-all duration-500 ${
    isScrolled || !isHome
      ? 'bg-[#FBF6F3]/90 backdrop-blur-md border-b border-[#E8D8D1] py-4'
      : 'bg-transparent py-6'
  }`;

  const textColor = 'text-[#8E5E4F]';

  return (
    <>
      <header className={navClass}>
        <div className="container mx-auto px-4 md:px-8">
          <div className="flex items-center justify-between">

            {/* Logo — centered on mobile, left on desktop */}
            <Link href="/" className="flex-1 md:flex-none text-center md:text-left">
              <span className={`font-serif text-xl md:text-2xl tracking-widest ${textColor} uppercase`}>
                TSDD Eclat
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-8">
              <Link href="/new-arrivals" className={`text-sm tracking-widest uppercase hover:opacity-70 transition-opacity ${textColor}`}>
                New Arrivals
              </Link>
              <Link href="/shop" className={`text-sm tracking-widest uppercase hover:opacity-70 transition-opacity ${textColor}`}>
                Shop All
              </Link>

              <div
                className="relative group"
                onMouseEnter={() => setIsMegaMenuOpen(true)}
                onMouseLeave={() => setIsMegaMenuOpen(false)}
              >
                <Link href="/collections" className={`text-sm tracking-widest uppercase hover:opacity-70 transition-opacity flex items-center gap-1 ${textColor}`}>
                  Collections <ChevronDown className="w-3 h-3" />
                </Link>

                <AnimatePresence>
                  {isMegaMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      transition={{ duration: 0.3 }}
                      className="absolute top-full left-1/2 -translate-x-1/2 mt-4 w-[600px] bg-[#FBF6F3] border border-[#E8D8D1] shadow-xl rounded-sm overflow-hidden"
                    >
                      <div className="p-8 grid grid-cols-2 gap-8">
                        <div>
                          <h3 className="font-serif text-lg mb-4 text-[#8E5E4F]">Featured Collections</h3>
                          <ul className="space-y-3">
                            {collections.map(c => (
                              <li key={c.id}>
                                <Link href={`/collections/${c.slug}`} className="text-[#8E5E4F]/80 hover:text-[#B47A67] transition-colors text-sm">
                                  {c.name}
                                </Link>
                              </li>
                            ))}
                          </ul>
                          <div className="mt-6 pt-6 border-t border-[#E8D8D1]">
                            <Link href="/collections" className="text-sm uppercase tracking-widest text-[#B47A67] hover:opacity-80 transition-opacity">
                              View All Collections →
                            </Link>
                          </div>
                        </div>
                        <div className="relative h-full min-h-[200px] bg-[#F7F1EE]">
                          <img
                            src={collections[0].image}
                            alt="Featured collection"
                            className="absolute inset-0 w-full h-full object-cover"
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <Link href="/lookbook" className={`text-sm tracking-widest uppercase hover:opacity-70 transition-opacity ${textColor}`}>
                Lookbook
              </Link>
              <Link href="/about" className={`text-sm tracking-widest uppercase hover:opacity-70 transition-opacity ${textColor}`}>
                Maison
              </Link>
            </nav>

            {/* Desktop Icons only */}
            <div className={`hidden md:flex items-center gap-6 ${textColor}`}>
              <div className="relative">
                <AnimatePresence>
                  {isSearchOpen && (
                    <motion.input
                      initial={{ width: 0, opacity: 0 }}
                      animate={{ width: 200, opacity: 1 }}
                      exit={{ width: 0, opacity: 0 }}
                      className="absolute right-8 top-1/2 -translate-y-1/2 bg-transparent border-b border-[#B47A67] focus:outline-none text-sm px-2 py-1 text-[#8E5E4F]"
                      placeholder="Search..."
                      autoFocus
                      onBlur={() => setIsSearchOpen(false)}
                    />
                  )}
                </AnimatePresence>
                <button onClick={() => setIsSearchOpen(!isSearchOpen)} className="hover:opacity-70 transition-opacity">
                  <Search className="w-5 h-5" />
                </button>
              </div>

              <Link href="/shop" className="hover:opacity-70 transition-opacity relative">
                <Heart className="w-5 h-5" />
                {wishlistItems.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-3 h-3 bg-[#B47A67] rounded-full" />
                )}
              </Link>

              <button onClick={() => setIsCartOpen(true)} className="hover:opacity-70 transition-opacity relative">
                <ShoppingBag className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 w-4 h-4 bg-[#B47A67] text-white text-[10px] flex items-center justify-center rounded-full">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>

          </div>
        </div>
      </header>

      <CartDrawer />
    </>
  );
}
