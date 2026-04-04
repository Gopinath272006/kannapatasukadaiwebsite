import { useEffect, useState } from 'react';
import { useRoute } from 'wouter';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { products } from '@/data/products';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { Heart, ChevronRight, Ruler } from 'lucide-react';
import { Link } from 'wouter';
import { motion } from 'framer-motion';

export default function ProductDetail() {
  const [, params] = useRoute('/products/:id');
  const productId = params?.id;
  const product = products.find(p => p.id === productId);
  
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  
  const [selectedColor, setSelectedColor] = useState(product?.colors[0].name);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  
  useEffect(() => {
    if (product) {
      setSelectedColor(product.colors[0].name);
      setSelectedSize(null);
      setActiveImage(0);
    }
  }, [product]);

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <p className="text-xl">Product not found.</p>
        </div>
        <Footer />
      </div>
    );
  }

  const isWished = isInWishlist(product.id);

  const handleAddToCart = () => {
    if (!selectedSize) {
      alert("Please select a size");
      return;
    }
    addToCart({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.images[0],
      color: selectedColor || product.colors[0].name,
      size: selectedSize,
      quantity
    });
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background">
      <Navbar />
      
      <main className="flex-1 pt-24 pb-24">
        {/* Breadcrumbs */}
        <div className="container mx-auto px-4 md:px-8 mb-8">
          <nav className="flex items-center text-xs tracking-widest uppercase text-muted-foreground">
            <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
            <ChevronRight className="w-3 h-3 mx-2" />
            <Link href="/shop" className="hover:text-foreground transition-colors">Shop</Link>
            <ChevronRight className="w-3 h-3 mx-2" />
            <span className="text-foreground">{product.name}</span>
          </nav>
        </div>

        <div className="container mx-auto px-4 md:px-8">
          <div className="flex flex-col lg:flex-row gap-12 lg:gap-24">
            
            {/* Image Gallery */}
            <div className="lg:w-3/5 flex flex-col md:flex-row gap-4">
              <div className="hidden md:flex flex-col gap-4 w-20 flex-shrink-0">
                {product.images.map((img, i) => (
                  <button 
                    key={i}
                    onClick={() => setActiveImage(i)}
                    className={`aspect-[3/4] overflow-hidden border ${activeImage === i ? 'border-primary' : 'border-transparent'} transition-colors`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
              <div className="flex-1 bg-muted relative aspect-[3/4]">
                <motion.img 
                  key={activeImage}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5 }}
                  src={product.images[activeImage]} 
                  alt={product.name} 
                  className="w-full h-full object-cover"
                />
              </div>
              {/* Mobile thumbnails */}
              <div className="flex md:hidden gap-2 mt-4 overflow-x-auto pb-2">
                {product.images.map((img, i) => (
                  <button 
                    key={i}
                    onClick={() => setActiveImage(i)}
                    className={`w-16 aspect-[3/4] flex-shrink-0 overflow-hidden border ${activeImage === i ? 'border-primary' : 'border-transparent'} transition-colors`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Product Info */}
            <div className="lg:w-2/5">
              <div className="sticky top-32">
                <div className="mb-8 border-b border-border pb-8">
                  <h1 className="font-serif text-3xl md:text-4xl mb-4">{product.name}</h1>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <p className="text-xl text-foreground">${product.price}</p>
                      {product.originalPrice && (
                        <p className="text-muted-foreground line-through">${product.originalPrice}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Color Selection */}
                <div className="mb-8">
                  <p className="text-sm font-medium tracking-widest uppercase mb-4">Color: <span className="text-muted-foreground">{selectedColor}</span></p>
                  <div className="flex gap-3">
                    {product.colors.map(color => (
                      <button
                        key={color.name}
                        onClick={() => setSelectedColor(color.name)}
                        className={`w-8 h-8 rounded-full border-2 transition-all ${selectedColor === color.name ? 'border-primary scale-110' : 'border-transparent hover:scale-110'}`}
                        style={{ backgroundColor: color.hex }}
                        title={color.name}
                      />
                    ))}
                  </div>
                </div>

                {/* Size Selection */}
                <div className="mb-8">
                  <div className="flex justify-between items-center mb-4">
                    <p className="text-sm font-medium tracking-widest uppercase">Size</p>
                    <button className="flex items-center gap-1 text-xs tracking-widest uppercase text-muted-foreground hover:text-foreground transition-colors">
                      <Ruler className="w-3 h-3" /> Size Guide
                    </button>
                  </div>
                  <div className="grid grid-cols-5 gap-2">
                    {product.sizes.map(size => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`py-3 text-sm border transition-colors ${
                          selectedSize === size 
                            ? 'border-primary bg-primary/5 text-primary' 
                            : 'border-border hover:border-foreground text-foreground'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-4 mb-12">
                  <button 
                    onClick={handleAddToCart}
                    className="flex-1 bg-foreground text-background py-4 tracking-widest uppercase text-sm hover:bg-foreground/90 transition-colors"
                  >
                    Add to Cart
                  </button>
                  <button 
                    onClick={() => toggleWishlist(product.id)}
                    className="w-14 border border-border flex items-center justify-center hover:bg-muted transition-colors"
                  >
                    <Heart className={`w-5 h-5 ${isWished ? 'fill-primary text-primary' : 'text-foreground'}`} />
                  </button>
                </div>

                {/* Details Accordion */}
                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-medium tracking-widest uppercase mb-2">Description</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{product.description}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium tracking-widest uppercase mb-2">Fabric & Care</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{product.fabric}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium tracking-widest uppercase mb-2">Fit</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{product.fit}</p>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
