import { useState } from "react";
import { Link } from "wouter";
import { Heart, Plus, Minus, Eye } from "lucide-react";
import { motion } from "framer-motion";
import { Product } from "@/lib/types";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { QuickView } from "@/components/shop/QuickView";

interface ProductCardProps {
  product: Product;
  index?: number;
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { addToCart, updateQuantity, removeFromCart, items } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  const cartItem = items.find(i => i.productId === product.id);
  const cartQty = cartItem?.quantity || 0;
  const defaultSize = (product.sizes && product.sizes[0]) || (product.variants && product.variants[0]) || "One Size";

  const badgeColors: Record<string, string> = {
    NEW: "bg-[#7A8F63] text-white",
    BESTSELLER: "bg-[#C8927D] text-white",
    SALE: "bg-red-500 text-white",
    LIMITED: "bg-[#3E4A34] text-white",
  };

  const handleIncrement = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    if (cartQty === 0) {
      addToCart({ 
        productId: product.id, 
        name: product.name, 
        price: product.price, 
        image: product.image || (product.images && product.images[0]) || '', 
        color: '', 
        size: defaultSize, 
        quantity: 1,
        rating: product.rating,
        reviews: product.reviews || product.reviewCount || 0,
        originalPrice: product.originalPrice
      });
    } else if (cartItem) {
      updateQuantity(cartItem.productId, cartItem.color, cartItem.size, cartQty + 1);
    }
  };

  const handleDecrement = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    if (!cartItem) return;
    if (cartQty <= 1) removeFromCart(cartItem.productId, cartItem.color, cartItem.size);
    else updateQuantity(cartItem.productId, cartItem.color, cartItem.size, cartQty - 1);
  };

  const handleAddClick = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    addToCart({ 
      productId: product.id, 
      name: product.name, 
      price: product.price, 
      image: product.image || (product.images && product.images[0]) || '', 
      color: '', 
      size: defaultSize, 
      quantity: 1,
      rating: product.rating,
      reviews: product.reviews || product.reviewCount || 0,
      originalPrice: product.originalPrice
    });
  };

  return (
    <>
      <motion.article
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: index * 0.05, ease: "easeOut" }}
        className="group relative bg-[#FBF6F3] rounded-xl border border-[#DDE5D3] overflow-hidden transition-all duration-300 hover:shadow-lg"
      >
        {/* Image Container */}
        <Link href={`/products/${product.id}`}>
          <div className="relative w-full bg-white border-b border-[#DDE5D3] cursor-pointer overflow-hidden flex items-center justify-center">
            <div className="w-full h-[240px] sm:h-[240px] md:h-[320px] lg:h-[260px] flex items-center justify-center p-4">
              <img
                src={product.image || (product.images && product.images[0]) || undefined}
                alt={product.name}
                className="max-h-full max-w-full object-contain transition-transform duration-700 group-hover:scale-105"
                loading="lazy"
              />
            </div>
            {/* Quick View Overlay */}
            <div className="absolute inset-0 bg-[#3E4A34]/0 group-hover:bg-[#3E4A34]/5 transition-all duration-500 flex items-center justify-center">
              <button
                onClick={e => { e.preventDefault(); e.stopPropagation(); setQuickViewOpen(true); }}
                className="opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0 flex items-center gap-1.5 bg-white text-[#3E4A34] text-xs px-4 py-2 rounded-full shadow-md hover:bg-[#7A8F63] hover:text-white"
              >
                <Eye className="h-3 w-3" /> Quick View
              </button>
            </div>
          </div>
        </Link>

        {/* Badge */}
        {product.badge && (
          <div className={`absolute top-3 left-3 text-[10px] tracking-wider px-2 py-0.5 rounded-full font-medium shadow-sm ${badgeColors[product.badge] || "bg-[#7A8F63] text-white"}`}>
            {product.badge}
          </div>
        )}

        {/* Wishlist */}
        <button
          onClick={e => { e.preventDefault(); e.stopPropagation(); toggleWishlist(product.id); }}
          className="absolute top-3 right-3 p-1.5 bg-white/90 rounded-full shadow-sm hover:bg-white transition-colors"
          aria-label="Add to wishlist"
        >
          <Heart className={`h-4 w-4 transition-colors ${isInWishlist(product.id) ? "fill-red-400 text-red-400" : "text-[#3E4A34]/50"}`} />
        </button>

        {/* Content Block */}
        <div className="p-4 bg-white flex flex-col justify-between" style={{ minHeight: '140px' }}>
          <div>
            <div className="flex items-center justify-between mb-1">
              <div className="text-[10px] tracking-[0.18em] uppercase text-[#3E4A34]/50 truncate pe-2">{product.brand || "KANNAN PATTASU KADAI"}</div>
              {/* Rating dots */}
              <div className="flex items-center gap-1.5 mt-2">
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className={`h-1.5 w-1.5 rounded-full ${i < Math.floor(product.rating || 0) ? "bg-[#C8927D]" : "bg-[#DDE5D3]"}`} />
                  ))}
                </div>
                <span className="text-[10px] text-[#3E4A34]/50">({product.reviews || product.reviewCount || 0})</span>
              </div>
            </div>

            <Link href={`/products/${product.id}`}>
              <h3 className="font-serif text-[15px] leading-tight text-[#3E4A34] mb-3 cursor-pointer hover:text-[#7A8F63] transition-colors line-clamp-2">
                {product.name}
              </h3>
            </Link>
          </div>

          <div className="flex items-end justify-between mt-auto pt-2 border-t border-[#DDE5D3]/50">
            <div>
              <div className="flex items-end gap-2">
                <span className="font-semibold text-lg text-[#3E4A34] leading-none">₹{(Number(product.price) || 0).toFixed(0)}</span>
                {product.originalPrice && Number(product.originalPrice) > Number(product.price) && (
                  <span className="text-[11px] text-[#3E4A34]/40 line-through pb-[2px]">₹{Number(product.originalPrice).toFixed(0)}</span>
                )}
              </div>
            </div>

            {/* Cart Controls */}
            <div className="shrink-0 flex items-center justify-end min-w-[70px]">
              {product.inStock === false ? (
                <span className="text-[10px] uppercase tracking-wider text-red-500 font-medium">Out of stock</span>
              ) : cartQty > 0 ? (
                <div className="flex items-center rounded-lg border border-[#7A8F63] overflow-hidden bg-white shadow-sm">
                  <button onClick={handleDecrement} className="flex items-center justify-center w-7 h-7 bg-[#7A8F63] text-white hover:bg-[#A86F5C] transition-colors active:scale-95">
                    <Minus size={12} strokeWidth={3} />
                  </button>
                  <span className="text-[13px] font-semibold text-[#3E4A34] w-8 flex justify-center tabular-nums">{cartQty}</span>
                  <button onClick={handleIncrement} className="flex items-center justify-center w-7 h-7 bg-[#7A8F63] text-white hover:bg-[#A86F5C] transition-colors active:scale-95">
                    <Plus size={12} strokeWidth={3} />
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleAddClick}
                  className="text-[11px] font-semibold tracking-wider uppercase px-4 py-1.5 rounded-full border border-[#DDE5D3] text-[#3E4A34] transition-colors hover:bg-[#7A8F63] hover:text-white hover:border-[#7A8F63]"
                >
                  Add
                </button>
              )}
            </div>
          </div>
        </div>
      </motion.article>

      <QuickView product={product} open={quickViewOpen} onClose={() => setQuickViewOpen(false)} />
    </>
  );
}
