import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'wouter';
import { ChevronLeft, Mic, Clock, Search as SearchIcon } from 'lucide-react';
import { useSearchContext } from '@/context/SearchContext';
import useFirebaseProducts from '@/hooks/useFirebaseProducts';
import useFirebaseCategories from '@/hooks/useFirebaseCategories';

export default function SearchOverlay() {
  const { isSearchOpen, closeSearch } = useSearchContext();
  const [searchQuery, setSearchQuery] = useState('');
  const [_, setLocation] = useLocation();
  const inputRef = useRef<HTMLInputElement>(null);

  const { products } = useFirebaseProducts();
  const { categories, loading: catLoading } = useFirebaseCategories();
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  // Auto-focus input when opened
  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
      setSearchQuery(''); // Reset on close
    }
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isSearchOpen]);

  // Load recent searches
  useEffect(() => {
    const saved = localStorage.getItem('eclat_recent_searches');
    if (saved) {
      try {
        setRecentSearches(JSON.parse(saved));
      } catch (e) {}
    }
  }, []);

  const saveRecentSearch = (query: string) => {
    if (!query.trim()) return;
    const updated = [query.trim(), ...recentSearches.filter((s) => s.toLowerCase() !== query.trim().toLowerCase())].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem('eclat_recent_searches', JSON.stringify(updated));
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem('eclat_recent_searches');
  };

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isSearchOpen) {
        closeSearch();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen, closeSearch]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      saveRecentSearch(searchQuery);
      closeSearch();
      setLocation(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleRecentClick = (query: string) => {
    setSearchQuery(query);
    saveRecentSearch(query);
    closeSearch();
    setLocation(`/shop?search=${encodeURIComponent(query)}`);
  };

  const handleCategoryClick = (catId: string) => {
    closeSearch();
    setLocation(`/shop?category=${catId}`);
  };

  const handleProductClick = (id: string) => {
    saveRecentSearch(searchQuery);
    closeSearch();
    setLocation(`/product/${id}`);
  };

  const searchResults = searchQuery.trim()
    ? products.filter(
        (p) =>
          p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.brand?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.category?.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 8)
    : [];

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] bg-white flex flex-col overflow-hidden"
        >
          {/* App-like Top Header */}
          <div className="bg-white border-b border-[#DDE5D3]/50 px-4 py-3 shadow-sm flex items-center gap-3">
            <button onClick={closeSearch} className="p-1 -ml-1 text-[#7A8F63] hover:bg-[#F4F6F1] rounded-full transition-colors">
              <ChevronLeft className="w-7 h-7" />
            </button>
            <form onSubmit={handleSearchSubmit} className="flex-1 flex items-center relative">
              <input
                ref={inputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Product name or a brand..."
                className="w-full bg-transparent text-[#3E4A34] text-base outline-none placeholder:text-[#3E4A34]/40 font-medium"
              />
            </form>
            <button className="p-2 text-[#7A8F63] hover:bg-[#F4F6F1] rounded-full transition-colors">
              <Mic className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto bg-white p-4">
            {!searchQuery.trim() ? (
              <div className="max-w-2xl mx-auto w-full">
                {/* Recent Searches */}
                {recentSearches.length > 0 && (
                  <div className="mb-8">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xs font-bold text-[#3E4A34]/50 tracking-widest uppercase">
                        Your Recent Searches
                      </h3>
                      <button
                        onClick={clearRecentSearches}
                        className="text-sm font-semibold text-[#7A8F63] hover:opacity-80 transition-opacity"
                      >
                        Clear
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                      {recentSearches.map((term, i) => (
                        <button
                          key={i}
                          onClick={() => handleRecentClick(term)}
                          className="flex items-center gap-1.5 px-3 py-1.5 border border-[#DDE5D3] rounded-full text-sm font-medium text-[#3E4A34] bg-white hover:bg-[#F4F6F1] transition-colors shadow-sm"
                        >
                          <Clock className="w-3.5 h-3.5 text-[#3E4A34]/40" />
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Categories Grid (What's on your mind?) */}
                <div>
                  <h3 className="text-xs font-bold text-[#3E4A34]/50 tracking-widest uppercase mb-6">
                    What's on your mind?
                  </h3>
                  
                  {catLoading ? (
                    <div className="grid grid-cols-3 md:grid-cols-4 gap-y-6 gap-x-4 animate-pulse">
                      {[...Array(6)].map((_, i) => (
                        <div key={i} className="flex flex-col items-center gap-2">
                          <div className="w-20 h-20 rounded-full bg-[#F4F6F1]" />
                          <div className="h-3 w-16 bg-[#F4F6F1] rounded" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 md:grid-cols-4 gap-y-8 gap-x-4">
                      {categories.slice(0, 12).map((cat) => (
                        <button
                          key={cat.id}
                          onClick={() => handleCategoryClick(cat.id)}
                          className="flex flex-col items-center gap-3 group"
                        >
                          <div className="w-[84px] h-[84px] sm:w-24 sm:h-24 rounded-full overflow-hidden bg-[#F4F6F1] border border-[#DDE5D3]/50 shadow-sm group-hover:shadow-md group-hover:border-[#7A8F63] transition-all">
                            {cat.image ? (
                              <img
                                src={cat.image}
                                alt={cat.name}
                                className="w-full h-full object-cover mix-blend-multiply group-hover:scale-110 transition-transform duration-500"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <SearchIcon className="w-8 h-8 text-[#7A8F63]/30" />
                              </div>
                            )}
                          </div>
                          <span className="text-[13px] sm:text-sm font-semibold text-[#3E4A34] text-center leading-tight line-clamp-2 max-w-[80px] sm:max-w-[96px]">
                            {cat.name}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              // Active Search Results
              <div className="max-w-2xl mx-auto w-full">
                {searchResults.length === 0 ? (
                  <div className="text-center py-20">
                    <div className="w-16 h-16 bg-[#F4F6F1] rounded-full flex items-center justify-center mx-auto mb-4">
                      <SearchIcon className="w-8 h-8 text-[#3E4A34]/30" />
                    </div>
                    <p className="text-lg font-semibold text-[#3E4A34]">No matching items found</p>
                    <p className="text-[#3E4A34]/50 text-sm mt-1">Try searching for a different keyword.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {searchResults.map((product) => (
                      <div
                        key={product.id}
                        onClick={() => handleProductClick(product.id)}
                        className="flex items-center gap-4 p-3 rounded-2xl hover:bg-[#F4F6F1] transition-colors cursor-pointer border border-transparent hover:border-[#DDE5D3]"
                      >
                        <div className="w-16 h-16 shrink-0 rounded-xl overflow-hidden bg-[#F4F6F1] border border-[#DDE5D3]/30">
                          {product.images && product.images[0] && (
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <div className="flex-1 min-w-0 border-b border-[#DDE5D3]/30 pb-3">
                          <h4 className="text-[#3E4A34] text-sm font-bold truncate">
                            {product.name}
                          </h4>
                          {product.category && (
                            <p className="text-xs text-[#3E4A34]/50 truncate mt-0.5">In {product.category}</p>
                          )}
                        </div>
                      </div>
                    ))}
                    
                    <button
                      onClick={handleSearchSubmit}
                      className="w-full py-3.5 bg-[#F4F6F1] text-[#7A8F63] font-bold text-sm rounded-xl hover:bg-[#DDE5D3] transition-colors"
                    >
                      See all results for "{searchQuery}"
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
