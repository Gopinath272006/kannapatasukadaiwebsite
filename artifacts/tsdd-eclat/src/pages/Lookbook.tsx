import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { motion } from 'framer-motion';

export default function Lookbook() {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 pt-32 pb-24">
        <div className="container mx-auto px-4 md:px-8 text-center max-w-3xl mb-20">
          <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl mb-6">Autumn/Winter Editorial</h1>
          <p className="text-muted-foreground leading-relaxed">
            A celebration of the modern muse. Shot on location in Paris, this season's lookbook captures the effortless interplay between structured tailoring and fluid femininity.
          </p>
        </div>

        <div className="container mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-16">
            
            <motion.div 
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="md:col-span-12"
            >
              <div className="aspect-[16/9] md:aspect-[21/9] bg-muted w-full overflow-hidden">
                <img src="/images/lookbook-hero.png" alt="Editorial scene" className="w-full h-full object-cover" />
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="md:col-span-7"
            >
              <div className="aspect-[3/4] bg-muted w-full overflow-hidden">
                <img src="/images/collection-statement.png" alt="Statement piece" className="w-full h-full object-cover" />
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="md:col-span-5 flex flex-col justify-center"
            >
              <div className="max-w-sm mx-auto text-center md:text-left py-12 md:py-0">
                <h3 className="font-serif text-3xl mb-4">Commanding Presence</h3>
                <p className="text-muted-foreground mb-8 leading-relaxed">
                  Architectural silhouettes that demand attention. The Camille blazer redefines power dressing with its impeccable construction and feminine drape.
                </p>
              </div>
              <div className="aspect-[4/5] bg-muted w-full mt-auto overflow-hidden">
                <img src="/images/product-4.png" alt="Detail shot" className="w-full h-full object-cover" />
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="md:col-span-6"
            >
              <div className="aspect-square bg-muted w-full overflow-hidden">
                <img src="/images/collection-daily.png" alt="Daily luxury" className="w-full h-full object-cover" />
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="md:col-span-6"
            >
              <div className="aspect-square bg-muted w-full overflow-hidden">
                <img src="/images/collection-evening.png" alt="Evening glamour" className="w-full h-full object-cover" />
              </div>
            </motion.div>

            <div className="md:col-span-12 py-16 md:py-32 text-center max-w-2xl mx-auto">
              <h2 className="font-serif text-3xl md:text-4xl mb-6">"True luxury is the harmony of comfort and exquisite design."</h2>
              <p className="text-sm tracking-widest uppercase text-muted-foreground">— TSDD Eclat Design Studio</p>
            </div>

            <motion.div 
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="md:col-span-12"
            >
              <div className="aspect-[16/9] bg-muted w-full overflow-hidden">
                <img src="/images/lookbook-hero.png" alt="Editorial close" className="w-full h-full object-cover grayscale-[0.2]" />
              </div>
            </motion.div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
