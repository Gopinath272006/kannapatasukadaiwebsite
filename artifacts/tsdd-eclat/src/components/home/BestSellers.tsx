import { motion } from 'framer-motion';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import { products } from '@/data/products';
import ProductCard from '../product/ProductCard';
import { Link } from 'wouter';

export default function BestSellers() {
  const { ref, controls } = useScrollAnimation();
  
  const bestSellers = products.filter(p => p.isBestSeller).slice(0, 4);

  return (
    <section className="py-24 bg-card">
      <div className="container mx-auto px-4 md:px-8">
        <motion.div 
          ref={ref}
          initial="hidden"
          animate={controls}
          variants={{
            hidden: { opacity: 0, y: 30 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
          }}
          className="text-center mb-16"
        >
          <h2 className="font-serif text-3xl md:text-4xl mb-4">Our Iconic Pieces</h2>
          <p className="text-muted-foreground max-w-md mx-auto">The foundation of a modern wardrobe. Beloved by our community for their enduring elegance.</p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {bestSellers.map((product, i) => (
            <ProductCard key={product.id} product={product} index={i} />
          ))}
        </div>
        
        <div className="mt-16 text-center">
          <Link href="/shop" className="inline-block bg-foreground text-background px-10 py-4 text-sm tracking-widest uppercase hover:bg-foreground/90 transition-colors">
            Shop All Best Sellers
          </Link>
        </div>
      </div>
    </section>
  );
}
