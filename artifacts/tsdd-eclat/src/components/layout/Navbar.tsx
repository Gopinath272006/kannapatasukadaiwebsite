import { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { Search, Heart, ShoppingBag, Menu, X, ChevronDown } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { collections } from '@/data/collections';
import { motion, AnimatePresence } from 'framer-motion';
import CartDrawer from './CartDrawer';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMegaMenuOpen, setIsMegaMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { cartCount, setIsCartOpen } = useCart();
  const { items: wishlistItems } = useWishlist();
  const [location] = useLocation();

  const isHome = location === '/';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navClass = `fixed top-0 w-full z-50 transition-all duration-500 ${
    isScrolled || !isHome
      ? 'bg-background/80 backdrop-blur-md border-b border-border py-4'
      : 'bg-transparent py-6'
  }`;

  const textColor = isScrolled || !isHome ? 'text-foreground' : 'text-foreground';

  return (
    <>
      <header className={navClass}>
        <div className="container mx-auto px-4 md:px-8">
          <div className="flex items-center justify-between">
            {/* Mobile Menu Button */}
            <button 
              className="md:hidden"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu className={`w-6 h-6 ${textColor}`} />
            </button>

            {/* Logo */}
            <Link href="/" className="flex-1 md:flex-none text-center md:text-left">
              <span className={`font-serif text-2xl tracking-widest ${textColor} uppercase`}>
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
                      className="absolute top-full left-1/2 -translate-x-1/2 mt-4 w-[600px] bg-background border border-border shadow-xl rounded-sm overflow-hidden"
                    >
                      <div className="p-8 grid grid-cols-2 gap-8">
                        <div>
                          <h3 className="font-serif text-lg mb-4 text-foreground">Featured Collections</h3>
                          <ul className="space-y-3">
                            {collections.map(c => (
                              <li key={c.id}>
                                <Link href={`/collections/${c.slug}`} className="text-foreground/80 hover:text-primary transition-colors text-sm">
                                  {c.name}
                                </Link>
                              </li>
                            ))}
                          </ul>
                          <div className="mt-6 pt-6 border-t border-border">
                            <Link href="/collections" className="text-sm uppercase tracking-widest text-primary hover:opacity-80 transition-opacity">
                              View All Collections →
                            </Link>
                          </div>
                        </div>
                        <div className="relative h-full min-h-[200px] bg-muted">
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

            {/* Icons */}
            <div className={`flex items-center gap-4 md:gap-6 ${textColor}`}>
              <div className="relative hidden md:block">
                <AnimatePresence>
                  {isSearchOpen && (
                    <motion.input
                      initial={{ width: 0, opacity: 0 }}
                      animate={{ width: 200, opacity: 1 }}
                      exit={{ width: 0, opacity: 0 }}
                      className="absolute right-8 top-1/2 -translate-y-1/2 bg-transparent border-b border-border focus:outline-none text-sm px-2 py-1"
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
                  <span className="absolute -top-1 -right-1 w-3 h-3 bg-primary rounded-full" />
                )}
              </Link>
              
              <button onClick={() => setIsCartOpen(true)} className="hover:opacity-70 transition-opacity relative">
                <ShoppingBag className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 w-4 h-4 bg-primary text-primary-foreground text-[10px] flex items-center justify-center rounded-full">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background z-[60] flex flex-col"
          >
            <div className="p-6 flex justify-between items-center border-b border-border">
              <span className="font-serif text-xl tracking-widest uppercase">TSDD Eclat</span>
              <button onClick={() => setIsMobileMenuOpen(false)}>
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
              <Link href="/new-arrivals" className="text-xl font-serif" onClick={() => setIsMobileMenuOpen(false)}>New Arrivals</Link>
              <Link href="/shop" className="text-xl font-serif" onClick={() => setIsMobileMenuOpen(false)}>Shop All</Link>
              <Link href="/collections" className="text-xl font-serif" onClick={() => setIsMobileMenuOpen(false)}>Collections</Link>
              <Link href="/lookbook" className="text-xl font-serif" onClick={() => setIsMobileMenuOpen(false)}>Lookbook</Link>
              <Link href="/about" className="text-xl font-serif" onClick={() => setIsMobileMenuOpen(false)}>Maison</Link>
              <Link href="/journal" className="text-xl font-serif" onClick={() => setIsMobileMenuOpen(false)}>Journal</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <CartDrawer />
    </>
  );
}
