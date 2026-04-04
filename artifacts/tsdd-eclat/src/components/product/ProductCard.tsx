import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Search } from 'lucide-react';
import { Link } from 'wouter';
import { Product } from '@/data/products';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';

interface ProductCardProps {
  product: Product;
  index?: number;
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const isWished = isInWishlist(product.id);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCart({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.images[0],
      color: product.colors[0].name,
      size: product.sizes[0],
      quantity: 1
    });
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    toggleWishlist(product.id);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      className="group relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link href={`/products/${product.id}`} className="block relative aspect-[3/4] bg-muted overflow-hidden mb-4 rounded-sm">
        <img 
          src={product.images[0]} 
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        {product.images[1] && (
          <img 
            src={product.images[1]} 
            alt={`${product.name} alternate view`}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${isHovered ? 'opacity-100' : 'opacity-0'}`}
          />
        )}
        
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          {product.isNew && <span className="bg-background text-foreground text-xs px-2 py-1 uppercase tracking-widest">New</span>}
          {product.originalPrice && <span className="bg-destructive text-destructive-foreground text-xs px-2 py-1 uppercase tracking-widest">Sale</span>}
        </div>

        {/* Wishlist Button */}
        <button 
          onClick={handleWishlist}
          className="absolute top-3 right-3 w-8 h-8 bg-background/80 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-background transition-colors z-10"
        >
          <Heart className={`w-4 h-4 ${isWished ? 'fill-primary text-primary' : 'text-foreground'}`} />
        </button>

        {/* Quick Actions */}
        <AnimatePresence>
          {isHovered && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.2 }}
              className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/50 to-transparent flex gap-2"
            >
              <button 
                onClick={handleQuickAdd}
                className="flex-1 bg-background text-foreground text-xs py-3 uppercase tracking-widest font-medium hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                Quick Add
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </Link>

      <div className="flex justify-between items-start">
        <div>
          <h3 className="font-serif text-lg mb-1 group-hover:text-primary transition-colors">
            <Link href={`/products/${product.id}`}>{product.name}</Link>
          </h3>
          <p className="text-sm text-muted-foreground">{product.category}</p>
        </div>
        <div className="text-right">
          <p className="font-medium text-foreground">${product.price}</p>
          {product.originalPrice && (
            <p className="text-sm text-muted-foreground line-through">${product.originalPrice}</p>
          )}
        </div>
      </div>
      
      {/* Color Swatches */}
      <div className="flex gap-1.5 mt-3">
        {product.colors.map(color => (
          <div 
            key={color.name}
            className="w-3.5 h-3.5 rounded-full border border-border"
            style={{ backgroundColor: color.hex }}
            title={color.name}
          />
        ))}
      </div>
    </motion.div>
  );
}
