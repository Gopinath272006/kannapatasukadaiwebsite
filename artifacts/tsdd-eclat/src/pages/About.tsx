import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { motion } from 'framer-motion';

export default function About() {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <section className="relative h-[70vh] flex items-center justify-center pt-20">
          <div className="absolute inset-0">
            <img src="/images/lookbook-hero.png" alt="Atelier" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/40" />
          </div>
          <div className="relative z-10 text-center text-white px-4 max-w-3xl">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="font-serif text-5xl md:text-6xl lg:text-7xl mb-6"
            >
              La Maison
            </motion.h1>
          </div>
        </section>

        <section className="py-24">
          <div className="container mx-auto px-4 md:px-8 max-w-3xl text-center">
            <h2 className="font-serif text-3xl md:text-4xl mb-8 leading-relaxed">
              TSDD Eclat was founded on a singular vision: to create a wardrobe of enduring elegance for the modern woman.
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-6">
              We believe that clothing should be a source of quiet confidence. It should move with you, comforting and empowering you simultaneously. Our design philosophy marries the effortless grace of Parisian style with meticulous construction and premium materials.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Every seam, every drape, and every button is considered. We don't chase fleeting trends; we craft timeless silhouettes that will hold a place of honor in your wardrobe for years to come.
            </p>
          </div>
        </section>

        <section className="py-24 bg-card">
          <div className="container mx-auto px-4 md:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
              <div className="aspect-[4/5] bg-muted">
                <img src="/images/product-2.png" alt="Craftsmanship" className="w-full h-full object-cover" />
              </div>
              <div className="max-w-lg">
                <h3 className="font-serif text-3xl mb-6">Uncompromising Quality</h3>
                <p className="text-muted-foreground mb-6 leading-relaxed">
                  Our commitment to quality begins with the materials we select. From the finest grade-A Mongolian cashmere to fluid Italian silks and structured wools, we source our fabrics from the world's most esteemed mills.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  We partner with master artisans who share our dedication to exceptional craftsmanship. Each garment undergoes rigorous fitting and refinement processes to ensure the drape and cut are flawless.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
