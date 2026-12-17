import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { Mail, Phone, MapPin } from 'lucide-react';

export default function Contact() {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 pt-32 pb-24">
        <div className="container mx-auto px-4 md:px-8 max-w-5xl">
          <div className="text-center mb-16">
            <h1 className="font-serif text-4xl md:text-5xl mb-6">Contact Us</h1>
            <p className="text-muted-foreground max-w-xl mx-auto">
              We are here to assist you. Please reach out with any inquiries regarding our collections, sizing, or your order.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            <div>
              <h2 className="font-serif text-2xl mb-8">Send a Message</h2>
              <form className="space-y-6" onSubmit={e => e.preventDefault()}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs tracking-widest uppercase text-muted-foreground">First Name</label>
                    <input type="text" className="w-full bg-transparent border-b border-border py-2 focus:outline-none focus:border-primary transition-colors" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs tracking-widest uppercase text-muted-foreground">Last Name</label>
                    <input type="text" className="w-full bg-transparent border-b border-border py-2 focus:outline-none focus:border-primary transition-colors" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs tracking-widest uppercase text-muted-foreground">Email</label>
                  <input type="email" className="w-full bg-transparent border-b border-border py-2 focus:outline-none focus:border-primary transition-colors" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs tracking-widest uppercase text-muted-foreground">Order Number (Optional)</label>
                  <input type="text" className="w-full bg-transparent border-b border-border py-2 focus:outline-none focus:border-primary transition-colors" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs tracking-widest uppercase text-muted-foreground">Message</label>
                  <textarea rows={5} className="w-full bg-transparent border-b border-border py-2 focus:outline-none focus:border-primary transition-colors resize-none"></textarea>
                </div>
                <button type="submit" className="bg-foreground text-background w-full py-4 text-sm tracking-widest uppercase hover:bg-foreground/90 transition-colors">
                  Submit Inquiry
                </button>
              </form>
            </div>

            <div>
              <h2 className="font-serif text-2xl mb-8">Get in Touch</h2>
              
              <div className="space-y-8">
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-card rounded-full flex items-center justify-center flex-shrink-0 text-primary">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-medium mb-1">Client Services</h3>
                    <p className="text-muted-foreground text-sm mb-1">For general inquiries and celebrating advice.</p>
                    <a href="mailto:concierge@tsdd-kannan pattasu kadai.com" className="text-foreground hover:text-primary transition-colors text-sm">concierge@tsdd-kannan pattasu kadai.com</a>
                  </div>
                </div>
                
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-card rounded-full flex items-center justify-center flex-shrink-0 text-primary">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-medium mb-1">Call Us</h3>
                    <p className="text-muted-foreground text-sm mb-1">Monday – Friday, 9am – 6pm EST</p>
                    <a href="tel:+18001234567" className="text-foreground hover:text-primary transition-colors text-sm">+1 (800) 123-4567</a>
                  </div>
                </div>
                
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-card rounded-full flex items-center justify-center flex-shrink-0 text-primary">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-medium mb-1">Paris Flagship</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      15 Rue de la Paix<br />
                      75002 Paris<br />
                      France
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-12 p-8 bg-card rounded-sm">
                <h3 className="font-serif text-xl mb-4">Press & Wholesale</h3>
                <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                  For press inquiries, please contact <a href="mailto:press@tsdd-kannan pattasu kadai.com" className="text-foreground border-b border-foreground hover:text-primary hover:border-primary transition-colors">press@tsdd-kannan pattasu kadai.com</a>
                </p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  For wholesale inquiries, please contact <a href="mailto:wholesale@tsdd-kannan pattasu kadai.com" className="text-foreground border-b border-foreground hover:text-primary hover:border-primary transition-colors">wholesale@tsdd-kannan pattasu kadai.com</a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
