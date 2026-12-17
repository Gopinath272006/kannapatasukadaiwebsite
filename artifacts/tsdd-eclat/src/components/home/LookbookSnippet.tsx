import { motion } from 'framer-motion';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import { Link } from 'wouter';

export default function CatalogSnippet() {
  const { ref, controls } = useScrollAnimation();

  return (
    <section className="py-24 bg-background">
      <motion.div 
        ref={ref}
        initial="hidden"
        animate={controls}
        variants={{
          hidden: { opacity: 0 },
          visible: { opacity: 1, transition: { duration: 1 } }
        }}
        className="container mx-auto px-4 md:px-8"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="order-2 md:order-1 px-4 md:px-12 lg:px-24 text-center md:text-left">
            <p className="text-sm tracking-widest uppercase text-muted-foreground mb-4">Editorial</p>
            <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl mb-6 leading-tight">The Art of<br/>Dressing</h2>
            <p className="text-muted-foreground mb-8 leading-relaxed max-w-md mx-auto md:mx-0">
              Explore our latest catalog. A visual journey through the season's defining sparkles, capturing the essence of the Kannan Pattasu Kadai customer in her natural element.
            </p>
            <Link href="/catalog" className="inline-block border-b border-foreground pb-1 text-sm tracking-widest uppercase hover:text-primary hover:border-primary transition-colors">
              Explore Catalog
            </Link>
          </div>
          
          <div className="order-1 md:order-2">
            <div className="relative aspect-[4/5] md:aspect-[3/4] w-full max-w-lg mx-auto">
              <img 
                src="/images/catalog-hero.png" 
                alt="Kannan Pattasu Kadai Catalog" 
                className="w-full h-full object-cover rounded-sm shadow-xl"
              />
              <div className="absolute -bottom-8 -left-8 w-1/2 aspect-square hidden md:block">
                <img 
                  src="/images/collection-evening.png" 
                  alt="Detail shot" 
                  className="w-full h-full object-cover border-4 border-background shadow-lg"
                />
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
