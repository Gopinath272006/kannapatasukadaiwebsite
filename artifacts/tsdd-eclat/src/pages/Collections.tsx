import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { collections } from '@/data/collections';
import { Link } from 'wouter';
import { motion } from 'framer-motion';

export default function Collections() {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 pt-32 pb-24">
        <div className="container mx-auto px-4 md:px-8">
          <div className="text-center mb-20 max-w-2xl mx-auto">
            <h1 className="font-serif text-4xl md:text-5xl mb-6">Collections</h1>
            <p className="text-muted-foreground leading-relaxed">
              Explore our curated edits. Each collection is thoughtfully designed around specific moments in a woman's life, connected by our signature aesthetic of effortless luxury.
            </p>
          </div>

          <div className="space-y-24 md:space-y-32">
            {collections.map((collection, index) => (
              <div key={collection.id} className={`flex flex-col ${index % 2 !== 0 ? 'md:flex-row-reverse' : 'md:flex-row'} items-center gap-8 md:gap-16`}>
                <motion.div 
                  initial={{ opacity: 0, x: index % 2 !== 0 ? 50 : -50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="w-full md:w-1/2 aspect-[4/5] bg-muted relative group overflow-hidden"
                >
                  <Link href={`/collections/${collection.slug}`}>
                    <img 
                      src={collection.image} 
                      alt={collection.name} 
                      className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                    />
                  </Link>
                </motion.div>
                
                <motion.div 
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
                  className="w-full md:w-1/2 text-center md:text-left px-4"
                >
                  <span className="text-xs tracking-widest uppercase text-muted-foreground mb-4 block">Chapter 0{index + 1}</span>
                  <h2 className="font-serif text-3xl md:text-4xl mb-6">{collection.name}</h2>
                  <p className="text-muted-foreground mb-8 leading-relaxed max-w-md mx-auto md:mx-0">
                    {collection.description}
                  </p>
                  <Link 
                    href={`/collections/${collection.slug}`} 
                    className="inline-block border-b border-foreground pb-1 text-sm tracking-widest uppercase hover:text-primary hover:border-primary transition-colors"
                  >
                    Explore Collection
                  </Link>
                </motion.div>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
