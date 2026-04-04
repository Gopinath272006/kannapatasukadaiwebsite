import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Hero from '@/components/home/Hero';
import NewArrivals from '@/components/home/NewArrivals';
import FeaturedCollections from '@/components/home/FeaturedCollections';
import BestSellers from '@/components/home/BestSellers';
import BrandValues from '@/components/home/BrandValues';
import Testimonials from '@/components/home/Testimonials';
import LookbookSnippet from '@/components/home/LookbookSnippet';

export default function Home() {
  return (
    <div className="min-h-[100dvh] flex flex-col">
      <Navbar />
      <main className="flex-1 overflow-hidden">
        <Hero />
        
        {/* Brand Story */}
        <section className="py-32 bg-card text-center px-4">
          <div className="container mx-auto max-w-3xl">
            <div className="w-px h-16 bg-primary/30 mx-auto mb-10" />
            <h2 className="font-serif text-3xl md:text-4xl leading-relaxed text-foreground">
              Born from a desire for grace in every detail, TSDD Eclat crafts pieces for the woman who moves through the world with quiet confidence.
            </h2>
            <div className="w-px h-16 bg-primary/30 mx-auto mt-10" />
          </div>
        </section>
        
        <FeaturedCollections />
        
        <NewArrivals />
        
        <LookbookSnippet />
        
        <BestSellers />
        
        <BrandValues />
        
        <Testimonials />
        
        {/* Instagram Gallery placeholder */}
        <section className="py-20 bg-background">
          <div className="container mx-auto px-4 md:px-8">
            <div className="text-center mb-10">
              <h2 className="font-serif text-2xl mb-2">@TSDD_ECLAT</h2>
              <p className="text-sm text-muted-foreground uppercase tracking-widest">Follow our journey</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="aspect-square bg-muted relative group overflow-hidden cursor-pointer">
                  <img 
                    src={`/images/product-${(i % 5) + 1}.png`} 
                    alt="Instagram post" 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="text-white text-xs tracking-widest uppercase">View</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Newsletter */}
        <section className="py-24 bg-foreground text-background text-center px-4">
          <div className="container mx-auto max-w-2xl">
            <h2 className="font-serif text-3xl md:text-4xl mb-4">Join the Inner Circle</h2>
            <p className="text-background/70 mb-8">Subscribe to receive intimate updates, early access to collections, and exclusive invitations.</p>
            <form className="flex max-w-md mx-auto border-b border-background/30 pb-2" onSubmit={e => e.preventDefault()}>
              <input type="email" placeholder="Your email address" className="bg-transparent border-none outline-none flex-1 placeholder:text-background/50 text-background" />
              <button type="submit" className="text-sm tracking-widest uppercase hover:text-primary transition-colors">Subscribe</button>
            </form>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
