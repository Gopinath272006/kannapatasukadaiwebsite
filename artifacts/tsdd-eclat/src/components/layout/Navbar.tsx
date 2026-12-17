import { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { Search, Heart, ShoppingBag, ChevronDown, User, Menu, X, Tag } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { useAuth } from '@/context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import AnnouncementBar from '../home/AnnouncementBar';
import useFirebaseCategories from '@/hooks/useFirebaseCategories';
import { useSearchContext } from '@/context/SearchContext';

const navLinks = [
  { name: 'New Arrivals', href: '/new-arrivals' },
  { name: 'Shop All', href: '/shop' },
  { name: 'Collections', href: '/collections' },
  { name: 'Catalog', href: '/catalog' },
  { name: 'About Us', href: '/about' },
];

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMegaMenuOpen, setIsMegaMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { openSearch } = useSearchContext();
  const { cartCount, setIsCartOpen } = useCart();
  const { items: wishlistItems } = useWishlist();
  const { user } = useAuth();
  const [location] = useLocation();
  const { categories } = useFirebaseCategories();
  const [hoveredCat, setHoveredCat] = useState<string | null>(null);

  const isHome = location === '/';

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);

  const textColor = 'text-[#3E4A34]';

  return (
    <>
      <div className="fixed top-0 left-0 w-full z-50 flex flex-col">
        <AnnouncementBar />
        <header
          className={`relative transition-all duration-500 border-b ${
            isScrolled || !isHome || isMobileMenuOpen
              ? 'bg-[#FBF6F3]/95 backdrop-blur-md border-[#DDE5D3] py-3 shadow-sm'
              : 'bg-transparent border-transparent py-5'
          }`}
        >
          <div className="container mx-auto px-4 md:px-8">
            <div className="flex items-center justify-between">

              {/* Mobile Hamburger (left) */}
              <div className="flex-1 md:hidden flex justify-start">
                <button
                  className="p-2 -ml-2 focus:outline-none text-[#3E4A34] z-10"
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  aria-label="Toggle menu"
                >
                  {isMobileMenuOpen
                    ? <X size={24} strokeWidth={1.5} />
                    : <Menu size={24} strokeWidth={1.5} />
                  }
                </button>
              </div>

              {/* Logo */}
              <Link
                href="/"
                className="shrink-0 text-center md:text-left px-1 sm:px-2"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <span className={`font-serif italic text-lg sm:text-xl md:text-2xl tracking-wide ${textColor} whitespace-nowrap`}>
                  kannan pattasu kadai
                </span>
              </Link>

              {/* Desktop Navigation */}
              <nav className="hidden md:flex items-center gap-8">
                <Link
                  href="/new-arrivals"
                  className={`text-sm tracking-widest uppercase hover:opacity-70 transition-opacity ${textColor}`}
                >
                  New Arrivals
                </Link>
                <Link
                  href="/shop"
                  className={`text-sm tracking-widest uppercase hover:opacity-70 transition-opacity ${textColor}`}
                >
                  Shop All
                </Link>

                <div
                  className="relative group"
                  onMouseEnter={() => setIsMegaMenuOpen(true)}
                  onMouseLeave={() => setIsMegaMenuOpen(false)}
                >
                  <Link
                    href="/collections"
                    className={`text-sm tracking-widest uppercase hover:opacity-70 transition-opacity flex items-center gap-1 ${textColor}`}
                  >
                    Collections <ChevronDown className="w-3 h-3" />
                  </Link>

                  <AnimatePresence>
                    {isMegaMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        transition={{ duration: 0.25 }}
                        className="absolute top-full left-1/2 -translate-x-1/2 mt-4 w-[680px] bg-[#FBF6F3] border border-[#DDE5D3] shadow-2xl rounded-2xl overflow-hidden"
                      >
                        <div className="p-6 grid grid-cols-3 gap-3">
                          {categories.length === 0 ? (
                            <div className="col-span-3 py-6 text-center text-sm text-[#3E4A34]/40">Loading categories...</div>
                          ) : (
                            categories.slice(0, 5).map(cat => (
                              <Link
                                key={cat.id}
                                href={`/shop?category=${encodeURIComponent(cat.name)}`}
                                onMouseEnter={() => setHoveredCat(cat.id)}
                                onMouseLeave={() => setHoveredCat(null)}
                                className="group relative overflow-hidden rounded-xl aspect-square block"
                              >
                                {cat.image ? (
                                  <img
                                    src={cat.image}
                                    alt={cat.name}
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                  />
                                ) : (
                                  <div className="w-full h-full bg-[#DDE5D3] flex items-center justify-center">
                                    <Tag className="w-8 h-8 text-[#7A8F63]/50" />
                                  </div>
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                                <div className="absolute bottom-0 left-0 right-0 p-3">
                                  <p className="text-white text-sm font-medium leading-tight">{cat.name}</p>
                                  {cat.count != null && cat.count > 0 && (
                                    <p className="text-white/60 text-[10px] mt-0.5">{cat.count} items</p>
                                  )}
                                </div>
                              </Link>
                            ))
                          )}
                          {categories.length > 5 && (
                            <Link
                              href="/shop"
                              className="relative overflow-hidden rounded-xl aspect-square flex items-center justify-center bg-[#3E4A34] group"
                            >
                              <div className="text-center">
                                <p className="text-white font-serif text-2xl">+{categories.length - 5}</p>
                                <p className="text-white/60 text-[10px] uppercase tracking-wider mt-1">More</p>
                              </div>
                            </Link>
                          )}
                        </div>
                        <div className="border-t border-[#DDE5D3] px-6 py-3 bg-[#F4F6F1]/60 flex items-center justify-between">
                          <p className="text-xs text-[#3E4A34]/40">{categories.length} categories available</p>
                          <Link
                            href="/shop"
                            className="text-xs uppercase tracking-widest text-[#7A8F63] hover:text-[#A86F5C] transition-colors font-medium"
                          >
                            View All →
                          </Link>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <Link
                  href="/catalog"
                  className={`text-sm tracking-widest uppercase hover:opacity-70 transition-opacity ${textColor}`}
                >
                  Catalog
                </Link>
                <Link
                  href="/about"
                  className={`text-sm tracking-widest uppercase hover:opacity-70 transition-opacity ${textColor}`}
                >
                  About Us
                </Link>
              </nav>

              {/* Icons */}
              <div className={`flex-1 md:flex-none flex items-center justify-end gap-3 sm:gap-4 md:gap-6 ${textColor}`}>
                <div className="relative hidden md:block">
                  <button
                    onClick={openSearch}
                    className="hover:opacity-70 transition-opacity"
                  >
                    <Search className="w-5 h-5" />
                  </button>
                </div>

                <Link href="/profile" className="hover:opacity-70 transition-opacity relative">
                  {user?.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt="Profile"
                      className="w-5 h-5 rounded-full object-cover border border-[#DDE5D3]"
                    />
                  ) : (
                    <User className="w-5 h-5" />
                  )}
                </Link>

                <Link
                  href="/profile?tab=wishlist"
                  className="hover:opacity-70 transition-opacity relative hidden sm:block"
                >
                  <Heart className="w-5 h-5" />
                  {wishlistItems.length > 0 && (
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#7A8F63] rounded-full border border-white" />
                  )}
                </Link>

                <Link href="/cart" className="hover:opacity-70 transition-opacity relative">
                  <ShoppingBag className="w-5 h-5" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-[#7A8F63] text-white text-[9px] flex items-center justify-center rounded-full border border-white">
                      {cartCount}
                    </span>
                  )}
                </Link>
              </div>

            </div>
          </div>

          {/* Mobile Slide-Down Menu */}
          <AnimatePresence>
            {isMobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: '100vh' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="md:hidden absolute top-full left-0 w-full bg-[#FBF6F3] overflow-hidden text-[#3E4A34]"
              >
                <div className="flex flex-col px-6 py-8 space-y-6">
                  {navLinks.map((link, i) => (
                    <motion.div
                      key={link.name}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 + i * 0.05, duration: 0.5 }}
                    >
                      <Link
                        href={link.href}
                        className="text-2xl font-serif italic block py-2 border-b border-[#DDE5D3]"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        {link.name}
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>
      </div>
    </>
  );
}
