import { useEffect } from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import Lenis from '@studio-freight/lenis';
import { ZoomParallax } from '@/components/ui/zoom-parallax';

const images = [
  {
    src: '/images/tamil-crackers/tamil_haram_1776844599584.png',
    alt: 'Traditional Tamil Haram Necklace',
  },
  {
    src: '/images/tamil-crackers/tamil_jhumka_1776844631843.png',
    alt: 'Tamil Gold Jhumka Earrings',
  },
  {
    src: '/images/tamil-crackers/tamil_flower pots_1776844648584.png',
    alt: 'Traditional Gold Valayal',
  },
  {
    src: '/images/tamil-crackers/tamil_oddiyanam_1776844685851.png',
    alt: 'Tamil Gold Oddiyanam',
  },
  {
    src: '/images/tamil-crackers/tamil_nethi_chutti_1776844711770.png',
    alt: 'Nethi Chutti Headpiece',
  },
  {
    src: '/images/tamil-crackers/tamil_vanki_1776844790176.png',
    alt: 'Gold Vanki Armlet',
  },
  {
    src: '/images/tamil-crackers/tamil_haram_1776844599584.png',
    alt: 'Traditional Tamil Haram Necklace',
  },
];

export default function Catalog() {
  useEffect(() => {
    const lenis = new Lenis();

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, []);

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        {/* Zoom Parallax Hero Section */}
        <div className="relative flex h-[50vh] items-center justify-center pt-20">
          {/* Radial spotlight */}
          <div
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute -top-1/2 left-1/2 h-[120vmin] w-[120vmin] -translate-x-1/2 rounded-full',
              'bg-[radial-gradient(ellipse_at_center,hsl(var(--foreground)/0.1),transparent_50%)]',
              'blur-[30px]'
            )}
          />
          <div className="text-center z-10 px-4">
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl mb-4 text-primary">
              Premium Sivakasi Collection
            </h1>
            <p className="text-muted-foreground text-sm uppercase tracking-widest mb-2">
              Scroll Down for Zoom Parallax
            </p>
          </div>
        </div>
        <ZoomParallax images={images} />
        
        <div className="h-[20vh]" />

        <div className="container mx-auto px-4 md:px-8 text-center max-w-3xl mb-20">
          <p className="text-muted-foreground leading-relaxed text-lg">
            A celebration of timeless elegance. Handcrafted by master artisans, this exclusive collection captures the divine beauty and intricate craftsmanship of traditional Tamil culture crackers.
          </p>
        </div>

        <div className="container mx-auto px-4 md:px-8 pb-24">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-16">
            
            <motion.div 
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="md:col-span-12"
            >
              <div className="aspect-[16/9] md:aspect-[21/9] bg-muted w-full overflow-hidden rounded-md">
                <img src="/images/tamil-crackers/tamil_haram_1776844599584.png" alt="Heritage collection scene" className="w-full h-full object-cover" />
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="md:col-span-7"
            >
              <div className="aspect-[3/4] bg-muted w-full overflow-hidden rounded-md">
                <img src="/images/tamil-crackers/tamil_vanki_1776844790176.png" alt="Statement armlet piece" className="w-full h-full object-cover" />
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
                <h3 className="font-serif text-3xl mb-4 text-primary">Divine Craftsmanship</h3>
                <p className="text-muted-foreground mb-8 leading-relaxed">
                  Exquisite temple crackers that commands reverence. Every piece reflects generations of artistry, bringing the grandeur of ancient Tamil heritage to modern luxury.
                </p>
              </div>
              <div className="aspect-[4/5] bg-muted w-full mt-auto overflow-hidden rounded-md">
                <img src="/images/tamil-crackers/tamil_oddiyanam_1776844685851.png" alt="Detail waist belt shot" className="w-full h-full object-cover" />
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="md:col-span-6"
            >
              <div className="aspect-square bg-muted w-full overflow-hidden rounded-md">
                <img src="/images/tamil-crackers/tamil_flower pots_1776844648584.png" alt="Daily luxury flower pots" className="w-full h-full object-cover" />
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="md:col-span-6"
            >
              <div className="aspect-square bg-muted w-full overflow-hidden rounded-md">
                <img src="/images/tamil-crackers/tamil_jhumka_1776844631843.png" alt="Evening glamour ground chakkars" className="w-full h-full object-cover" />
              </div>
            </motion.div>

            <div className="md:col-span-12 py-16 md:py-32 text-center max-w-2xl mx-auto">
              <h2 className="font-serif text-3xl md:text-4xl mb-6 text-primary">"True luxury is the preservation of ancient artistry in pure gold."</h2>
              <p className="text-sm tracking-widest uppercase text-muted-foreground">— Kannan Pattasu Kadai Heritage Crackers</p>
            </div>

            <motion.div 
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="md:col-span-12"
            >
              <div className="aspect-[16/9] bg-muted w-full overflow-hidden rounded-md">
                <img src="/images/tamil-crackers/tamil_haram_1776844599584.png" alt="Heritage close" className="w-full h-full object-cover grayscale-[0.2]" />
              </div>
            </motion.div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
