import { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { motion } from 'framer-motion';
import {
  Search, Camera, Scan, ChevronDown,
  Home as HomeIcon, Store, Info, MessageCircle, ShoppingBag, Sparkles
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import useFirebaseCategories from '@/hooks/useFirebaseCategories';
import useFirebaseProducts from '@/hooks/useFirebaseProducts';
import ShopByCategory from '@/components/home/ShopByCategory';
import ShopByBrand from '@/components/home/ShopByBrand';
import DemoVideosSlider from '@/components/home/DemoVideosSlider';
import FAQ from '@/components/home/FAQ';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import useFirebaseOffers from '@/hooks/useFirebaseOffers';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { HomePageSkeleton } from '@/components/ui/SkeletonLoaders';
import AnnouncementBar from '@/components/home/AnnouncementBar';
import MainBannerSlider from '@/components/home/MainBannerSlider';
import { useSearchContext } from '@/context/SearchContext';


// 1. App Header Component (Mobile Only)
const AppHeader = () => {
  const { openSearch } = useSearchContext();

  return (
    <div className="md:hidden">
      <div className="bg-gradient-to-b from-[#DDE5D3]/80 to-[#F4F6F1] pt-4 pb-3 px-3 shadow-[0_2px_10px_rgba(142,94,79,0.05)]">
        <div className="flex items-center gap-2 mb-3 max-w-md mx-auto bg-white/60 backdrop-blur-md p-1.5 rounded-lg border border-[#DDE5D3]/80">
          <Link href="/profile?tab=adrockets" className="flex items-center gap-1 text-xs font-bold text-[#3E4A34] bg-[#F4F6F1] px-2 py-1 rounded flex-1 truncate cursor-pointer hover:bg-[#DDE5D3]/50 transition-colors">
            <HomeIcon className="w-3.5 h-3.5" /> DELIVER TO
            <span className="font-normal truncate opacity-80 ml-1">Select Delivery Address</span>
            <ChevronDown className="w-3.5 h-3.5 ml-auto" />
          </Link>
          <Link href="/profile" className="bg-[#F4F6F1] px-2 py-1 rounded flex items-center gap-1 text-xs font-bold text-[#3E4A34] shadow-inner hover:bg-[#DDE5D3]/50 transition-colors cursor-pointer">
            <Sparkles className="w-3.5 h-3.5 fill-current text-[#C8A96E]" /> Profile
          </Link>
        </div>

        <div className="relative max-w-md mx-auto">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 z-10 pointer-events-none">
            <Search className="w-5 h-5 text-[#3E4A34]/50 transition-colors" />
          </div>
          <div
            onClick={openSearch}
            className="w-full pl-10 pr-20 py-3 rounded-xl border border-[#DDE5D3] shadow-sm text-sm bg-white text-[#3E4A34]/40 cursor-text flex items-center h-[46px]"
          >
            Search for products...
          </div>
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-3">
            <Camera className="w-5 h-5 text-[#3E4A34]/50 hover:text-[#3E4A34] cursor-pointer" />
            <Scan className="w-5 h-5 text-[#3E4A34]/50 hover:text-[#3E4A34] cursor-pointer" />
          </div>
        </div>
      </div>
    </div>
  );
}

// 2. Category Strip Component
const CategoryStrip = () => {
  const { categories, loading } = useFirebaseCategories();
  const displayCategories = categories || [];

  return (
    <div className="bg-white pt-4 pb-3 overflow-x-auto hide-scrollbar border-b border-[#DDE5D3]/50 relative z-30">
      <div className="flex gap-5 md:gap-10 px-4 md:px-8 min-w-max max-w-md md:max-w-7xl mx-auto md:justify-center">
        {displayCategories.map((cat, i) => {
          const colors = FESTIVAL_COLORS[i % FESTIVAL_COLORS.length];
          return (
            <motion.div
              key={cat.id || i}
              initial={{ opacity: 0, y: -20, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: i * 0.08, type: 'spring', stiffness: 300, damping: 15 }}
            >
              <Link href={`/shop?category=${cat.id}`} className="flex flex-col items-center gap-2 min-w-[76px] md:min-w-[84px] relative cursor-pointer group text-[#3E4A34] hover:text-[#7A8F63] transition-colors" style={{ textDecoration: 'none' }}>
                <motion.div
                  whileHover={{ scale: 1.15, boxShadow: `0 8px 24px 0 ${colors.glow}` }}
                  whileTap={{ scale: 0.9 }}
                  className="w-[60px] h-[60px] md:w-[72px] md:h-[72px] flex items-center justify-center rounded-[20px] md:rounded-[24px] overflow-hidden relative shadow-sm"
                  style={{
                    background: colors.bg,
                    border: `1.5px solid ${colors.border}`,
                  }}
                >
                  {loading && <div className="absolute inset-0 bg-[#DDE5D3]/50 animate-pulse" />}
                  {cat.image ? (
                    <img src={cat.image} alt={cat.name} className="w-full h-full object-cover mix-blend-multiply opacity-90 transition-transform duration-500" />
                  ) : (
                    <Sparkles className="w-6 h-6 md:w-7 md:h-7 text-[#7A8F63]" />
                  )}

                  {/* Spark 1 */}
                  <motion.span
                    animate={{ y: [0, -10, 0], opacity: [0.9, 0, 0.9], scale: [1, 0.5, 1] }}
                    transition={{ duration: 2, repeat: Infinity, delay: i * 0.1, ease: 'easeInOut' }}
                    style={{
                      position: 'absolute',
                      width: 4, height: 4,
                      borderRadius: '50%',
                      background: colors.spark,
                      top: '15%', left: '20%',
                      boxShadow: `0 0 6px 2px ${colors.spark}`,
                      pointerEvents: 'none',
                    }}
                  />
                  {/* Spark 2 */}
                  <motion.span
                    animate={{ y: [0, -8, 0], opacity: [0.8, 0, 0.8], scale: [1, 0.4, 1] }}
                    transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.1 + 0.5, ease: 'easeInOut' }}
                    style={{
                      position: 'absolute',
                      width: 3, height: 3,
                      borderRadius: '50%',
                      background: colors.spark,
                      bottom: '15%', right: '20%',
                      boxShadow: `0 0 5px 2px ${colors.spark}`,
                      pointerEvents: 'none',
                    }}
                  />
                </motion.div>
                <span className="text-[11px] md:text-[13px] font-semibold tracking-tight text-center leading-tight line-clamp-2 px-1 max-w-[80px] md:max-w-[100px] transition-colors">{cat.name}</span>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

// 3. Hero Banner Component
const HeroBanner = () => {
  const { offers, loading } = useFirebaseOffers();
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true }, [Autoplay({ delay: 4000, stopOnInteraction: false })]);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on('select', () => setCurrent(emblaApi.selectedScrollSnap()));
  }, [emblaApi]);

  const displayOffers = offers || [];


  return (
    <div className="px-3 pt-4 max-w-md md:max-w-7xl mx-auto bg-white">
      <div className="relative rounded-2xl overflow-hidden shadow-md hover:shadow-lg transition-shadow border border-[#DDE5D3]/50" ref={emblaRef}>
        <div className="flex">
          {displayOffers.map((offer) => (
            <Link href={offer.link || "/shop"} key={offer.id} className="flex-none w-full relative aspect-[16/9] md:aspect-[21/9] lg:aspect-[24/9] bg-gradient-to-r from-[#F4F6F1] to-[#DDE5D3] flex items-center cursor-pointer">
              <div className="w-1/2 md:w-1/3 pl-5 md:pl-16 z-20">
                {offer.badge && (
                  <div className="bg-gradient-to-r from-[#C8A96E] to-[#7A8F63] text-white text-[9px] md:text-xs tracking-wider font-bold px-2 md:px-4 py-0.5 md:py-1 rounded shadow-sm inline-flex items-center gap-1 mb-2 md:mb-4 uppercase">
                    <Sparkles className="w-2.5 h-2.5 md:w-4 md:h-4" /> {offer.badge}
                  </div>
                )}
                <div className="bg-white px-2 py-1 md:px-4 md:py-2 rounded inline-block shadow-sm mb-2 md:mb-4 border border-[#DDE5D3]">
                  <span className="font-serif italic font-bold text-[#3E4A34] text-xs md:text-sm">Kannan Pattasu Kadai</span>
                </div>
                <h2 className="text-sm sm:text-base md:text-3xl font-medium text-[#3E4A34] leading-tight mb-1 md:mb-3 line-clamp-2">{offer.title}</h2>
                {offer.subtitle && <div className="text-lg sm:text-2xl md:text-5xl font-black text-[#3E4A34] tracking-tight">{offer.subtitle}</div>}
              </div>
              <div className="absolute right-0 top-0 bottom-0 w-[55%] md:w-[65%]">
                {loading && <div className="absolute inset-0 bg-[#DDE5D3]/50 animate-pulse" />}
                <img
                  src={offer.image}
                  alt={offer.title}
                  className="w-full h-full object-cover object-top"
                  style={{ maskImage: 'linear-gradient(to right, transparent, black 40%)', WebkitMaskImage: 'linear-gradient(to right, transparent, black 40%)' }}
                />
              </div>
            </Link>
          ))}
        </div>
      </div>

      <div className="flex justify-center gap-1.5 mt-3 mb-2">
        {displayOffers.map((_, i) => (
          <div key={i} onClick={() => emblaApi?.scrollTo(i)} className={`h-1.5 rounded-full transition-all cursor-pointer ${i === current ? 'w-4 bg-[#3E4A34]' : 'w-1.5 bg-[#DDE5D3]'}`} />
        ))}
      </div>
    </div>
  );
}


// Festival color palette (inline styles - no Tailwind dynamic classes)
const FESTIVAL_COLORS = [
  { bg: 'rgba(251,191,36,0.15)', border: 'rgba(251,191,36,0.4)', glow: 'rgba(251,191,36,0.5)', spark: '#FBBF24' },
  { bg: 'rgba(244,63,94,0.12)',  border: 'rgba(244,63,94,0.35)',  glow: 'rgba(244,63,94,0.45)',  spark: '#F43F5E' },
  { bg: 'rgba(139,92,246,0.12)', border: 'rgba(139,92,246,0.35)', glow: 'rgba(139,92,246,0.45)', spark: '#8B5CF6' },
  { bg: 'rgba(245,158,11,0.15)', border: 'rgba(245,158,11,0.4)', glow: 'rgba(245,158,11,0.5)',  spark: '#F59E0B' },
  { bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.35)', glow: 'rgba(16,185,129,0.45)', spark: '#10B981' },
  { bg: 'rgba(239,68,68,0.12)',  border: 'rgba(239,68,68,0.35)',  glow: 'rgba(239,68,68,0.45)',  spark: '#EF4444' },
  { bg: 'rgba(236,72,153,0.12)', border: 'rgba(236,72,153,0.35)', glow: 'rgba(236,72,153,0.45)', spark: '#EC4899' },
  { bg: 'rgba(234,179,8,0.15)',  border: 'rgba(234,179,8,0.4)',   glow: 'rgba(234,179,8,0.5)',   spark: '#EAB308' },
  { bg: 'rgba(249,115,22,0.13)', border: 'rgba(249,115,22,0.38)', glow: 'rgba(249,115,22,0.48)', spark: '#F97316' },
  { bg: 'rgba(99,102,241,0.12)', border: 'rgba(99,102,241,0.35)', glow: 'rgba(99,102,241,0.45)', spark: '#6366F1' },
  { bg: 'rgba(20,184,166,0.12)', border: 'rgba(20,184,166,0.35)', glow: 'rgba(20,184,166,0.45)', spark: '#14B8A6' },
  { bg: 'rgba(217,70,239,0.12)', border: 'rgba(217,70,239,0.35)', glow: 'rgba(217,70,239,0.45)', spark: '#D946EF' },
];

// 4. Sub Category Grid
const SubCategoryGrid = () => {
  const { categories, loading } = useFirebaseCategories();

  const items = categories && categories.length > 0
    ? categories.slice(0, 12).map((cat, i) => ({
      name: cat.name,
      img: cat.image || "",
      link: `/shop?category=${cat.id}`,
      colors: FESTIVAL_COLORS[i % FESTIVAL_COLORS.length],
    }))
    : [];

  return (
    <div style={{ padding: '8px 12px 24px', position: 'relative', background: 'white' }}>
      {/* Animated rainbow strip */}
      <div className="rainbow-strip" style={{ marginBottom: 14 }} />

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <motion.span
            animate={{ rotate: [0, 20, -20, 0], scale: [1, 1.4, 1] }}
            transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 2 }}
            style={{ fontSize: 18, display: 'inline-block' }}
          >✨</motion.span>
          <h3 style={{ fontWeight: 900, fontSize: 16, color: '#3E4A34', margin: 0 }}>Shop by Category</h3>
        </div>
        <span style={{ fontSize: 10, letterSpacing: '0.2em', fontWeight: 700, color: '#d97706', textTransform: 'uppercase' }}>
          🪔 Festival Special
        </span>
      </div>

      {/* Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
        gap: '16px 12px',
      }}
        className="md:grid-cols-8 lg:grid-cols-12"
      >
        {loading
          ? [...Array(8)].map((_, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
              <div style={{ width: '100%', aspectRatio: '1', borderRadius: 16, background: 'linear-gradient(135deg, #F4F6F1, #DDE5D3)', animation: 'pulse 1.5s ease-in-out infinite' }} />
              <div style={{ height: 8, width: '75%', borderRadius: 4, background: '#DDE5D3', animation: 'pulse 1.5s ease-in-out infinite' }} />
            </div>
          ))
          : items.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.7, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: i * 0.07, duration: 0.45, type: 'spring', stiffness: 200, damping: 14 }}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, cursor: 'pointer' }}
            >
              <a href={item.link} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, textDecoration: 'none', width: '100%' }}>
                <motion.div
                  whileHover={{ scale: 1.1, boxShadow: `0 8px 24px 0 ${item.colors.glow}` }}
                  whileTap={{ scale: 0.93 }}
                  style={{
                    width: '100%',
                    aspectRatio: '1',
                    borderRadius: 16,
                    overflow: 'hidden',
                    position: 'relative',
                    background: item.colors.bg,
                    border: `1.5px solid ${item.colors.border}`,
                    boxShadow: `0 4px 14px 0 ${item.colors.glow}`,
                  }}
                >
                  {item.img && (
                    <img
                      src={item.img}
                      alt={item.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', mixBlendMode: 'multiply' }}
                    />
                  )}

                  {/* Spark 1 */}
                  <motion.span
                    animate={{ y: [0, -14, 0], opacity: [0.9, 0, 0.9], scale: [1, 0.3, 1] }}
                    transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.15, ease: 'easeInOut' }}
                    style={{
                      position: 'absolute',
                      width: 6, height: 6,
                      borderRadius: '50%',
                      background: item.colors.spark,
                      top: '18%', left: '22%',
                      boxShadow: `0 0 8px 3px ${item.colors.spark}`,
                      pointerEvents: 'none',
                    }}
                  />
                  {/* Spark 2 */}
                  <motion.span
                    animate={{ y: [0, -12, 0], opacity: [0.8, 0, 0.8], scale: [1, 0.3, 1] }}
                    transition={{ duration: 1.9, repeat: Infinity, delay: i * 0.15 + 0.8, ease: 'easeInOut' }}
                    style={{
                      position: 'absolute',
                      width: 5, height: 5,
                      borderRadius: '50%',
                      background: item.colors.spark,
                      bottom: '20%', right: '18%',
                      boxShadow: `0 0 6px 3px ${item.colors.spark}`,
                      pointerEvents: 'none',
                    }}
                  />
                </motion.div>

                {/* Label */}
                <span style={{ fontSize: 10, fontWeight: 700, textAlign: 'center', color: '#3E4A34', lineHeight: 1.3, wordBreak: 'break-word', width: '100%', padding: '0 2px' }}>
                  {item.name}
                </span>
              </a>
            </motion.div>
          ))
        }
      </div>
    </div>
  );
}





// 5. Loved Ones Component
const LovedOnes = () => {
  const { products, loading } = useFirebaseProducts();
  const cards = products.filter(p => p.images && p.images.length > 0).slice(0, 5).map((p, i) => ({
    id: p.id,
    img: p.images[0],
    bg: ['bg-[#F2F8FB]', 'bg-[#FDF6E3]', 'bg-[#EAF5F2]', 'bg-[#F9F0F4]', 'bg-[#F0F4F8]'][i % 5]
  }));

  if (cards.length === 0) return null;


  return (
    <div className="px-3 pb-8 pt-2 max-w-md md:max-w-7xl mx-auto bg-white">
      <h3 className="font-black text-lg md:text-2xl text-[#3E4A34] mb-4 tracking-tight">Shop for Tamil festivals</h3>
      <div className="flex gap-3 md:gap-6 overflow-x-auto hide-scrollbar pb-2 -mx-3 px-3 md:mx-0 md:px-0">
        {cards.map((card, i) => (
          <Link href={`/product/${card.id}`} key={card.id || i} className={`min-w-[130px] md:min-w-[200px] w-[140px] md:w-[220px] rounded-[16px] md:rounded-[24px] overflow-hidden ${card.bg} relative aspect-[3/4] flex-shrink-0 cursor-pointer shadow-sm border border-[#DDE5D3]/30 hover:shadow-md transition-all group`}>
            {loading && <div className="absolute inset-0 bg-[#DDE5D3]/50 animate-pulse" />}
            <img src={card.img} alt="Gift" className="w-full h-full object-cover object-top mix-blend-multiply opacity-90 group-hover:scale-105 transition-transform duration-700" />
            {i === 2 && !loading && (
              <div className="absolute bottom-2 right-2 md:bottom-4 md:right-4 bg-[#1BCC7B] text-white text-[10px] md:text-sm font-bold px-2 py-0.5 md:px-3 md:py-1 rounded shadow-sm tracking-wider">
                Kannan Pattasu Kadai
              </div>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}

// 6. Bottom Navigation Component (Mobile Only)
const BottomNav = () => {
  const [location] = useLocation();
  const { items } = useCart();
  const cartCount = items.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="fixed sm:absolute bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-gray-100 flex justify-around items-center pt-3 pb-[calc(env(safe-area-inset-bottom,0px)+12px)] z-50 shadow-[0_-4px_24px_rgba(0,0,0,0.02)] md:hidden">
      <Link href="/" className={`flex flex-col items-center gap-1.5 transition-colors duration-200 ${location === '/' ? 'text-[#7A8F63]' : 'text-[#6B7A90]'}`}>
        <HomeIcon className="w-6 h-6" strokeWidth={location === '/' ? 2 : 1.75} />
        <span className="text-[12px] font-medium tracking-tight">Home</span>
      </Link>
      <Link href="/shop" className={`flex flex-col items-center gap-1.5 transition-colors duration-200 ${location === '/shop' ? 'text-[#7A8F63]' : 'text-[#6B7A90]'}`}>
        <Store className="w-6 h-6" strokeWidth={location === '/shop' ? 2 : 1.75} />
        <span className="text-[12px] font-medium tracking-tight">Shop</span>
      </Link>
      <Link href="/about" className={`flex flex-col items-center gap-1.5 transition-colors duration-200 ${location === '/about' ? 'text-[#7A8F63]' : 'text-[#6B7A90]'}`}>
        <Info className="w-6 h-6" strokeWidth={location === '/about' ? 2 : 1.75} />
        <span className="text-[12px] font-medium tracking-tight">About</span>
      </Link>
      <Link href="/contact" className={`flex flex-col items-center gap-1.5 transition-colors duration-200 ${location === '/contact' ? 'text-[#7A8F63]' : 'text-[#6B7A90]'}`}>
        <MessageCircle className="w-6 h-6" strokeWidth={location === '/contact' ? 2 : 1.75} />
        <span className="text-[12px] font-medium tracking-tight">Contact</span>
      </Link>
      <Link href="/cart" className={`flex flex-col items-center gap-1.5 relative transition-colors duration-200 ${location === '/cart' ? 'text-[#7A8F63]' : 'text-[#6B7A90]'}`}>
        <div className="relative">
          <ShoppingBag className="w-6 h-6" strokeWidth={location === '/cart' ? 2 : 1.75} />
          {cartCount > 0 && (
            <div className="absolute -top-1.5 -right-2.5 bg-[#7A8F63] text-white text-[11px] font-medium min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center border-2 border-white shadow-sm leading-none">
              {cartCount}
            </div>
          )}
        </div>
        <span className="text-[12px] font-medium tracking-tight">Bag</span>
      </Link>
    </div>
  );
};

// Main Export
export default function Home() {
  const { loading: productsLoading } = useFirebaseProducts();
  const { loading: categoriesLoading } = useFirebaseCategories();
  const { loading: offersLoading } = useFirebaseOffers();

  // Show skeleton if any of the main data sources are still loading
  if (productsLoading || categoriesLoading || offersLoading) {
    return <HomePageSkeleton />;
  }

  return (
    <div className="min-h-[100dvh] bg-[#F4F6F1] flex flex-col md:bg-white">
      <Navbar />

      {/* Main Content */}
      <div className="flex-1 w-full bg-white relative pb-20 md:pb-0 pt-24 md:pt-[140px]">
        <AppHeader />
        
        <MainBannerSlider />

        <CategoryStrip />
        <div className="w-[calc(100%-24px)] mx-auto h-[1px] bg-[#DDE5D3]/60 md:hidden my-1" />
        <HeroBanner />
        <div className="w-[calc(100%-24px)] mx-auto h-[1px] bg-[#DDE5D3]/60 md:hidden my-1" />
        <LovedOnes />
        <div className="w-[calc(100%-24px)] mx-auto h-[1px] bg-[#DDE5D3]/60 md:hidden my-1" />
        <ShopByCategory />
        <div className="w-[calc(100%-24px)] mx-auto h-[1px] bg-[#DDE5D3]/60 md:hidden my-1" />
        <ShopByBrand />
        <div className="w-[calc(100%-24px)] mx-auto h-[1px] bg-[#DDE5D3]/60 md:hidden my-1" />
        <DemoVideosSlider />
        <div className="w-[calc(100%-24px)] mx-auto h-[1px] bg-[#DDE5D3]/60 md:hidden my-1" />
        <FAQ />
      </div>

      <BottomNav />

      <div className="mt-20 pb-20 md:pb-0">
        <Footer />
      </div>
    </div>
  );
}

