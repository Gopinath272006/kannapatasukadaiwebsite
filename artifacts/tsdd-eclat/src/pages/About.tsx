import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { Sparkles, Shield, Star, MapPin } from 'lucide-react';

const stats = [
  { value: "25+", label: "Years of Excellence" },
  { value: "500+", label: "Firecracker Varieties" },
  { value: "1 Lakh+", label: "Happy Customers" },
  { value: "100%", label: "Safety Certified" },
];

const values = [
  {
    icon: Sparkles,
    title: "Premium Quality",
    desc: "Every firecracker is crafted from the finest grade materials, sourced from the heart of Sivakasi — the fireworks capital of India.",
  },
  {
    icon: Shield,
    title: "Safety First",
    desc: "All our products are BIS certified and comply with Indian explosive regulations, ensuring a safe and joyful celebration for your family.",
  },
  {
    icon: Star,
    title: "Unmatched Brilliance",
    desc: "Our firecrackers produce the most vivid, vibrant and spectacular bursts of colour — engineered to dazzle and delight.",
  },
  {
    icon: MapPin,
    title: "Proudly Tamil Nadu",
    desc: "Rooted in Tamil Nadu's rich fireworks heritage, we celebrate the culture and craftsmanship of our land in every product we sell.",
  },
];

export default function About() {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#F4F6F1]">
      <Navbar />
      <main className="flex-1">

        {/* ── Hero ── */}
        <section className="relative h-[75vh] flex items-center justify-center pt-20 overflow-hidden">
          <div className="absolute inset-0">
            <img
              src="/images/firecracker-hero.png"
              alt="Premium Firecrackers Tamil Nadu"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-black/70" />
          </div>
          <div className="relative z-10 text-center text-white px-6 max-w-4xl mx-auto">
            <p className="text-[11px] tracking-[0.4em] uppercase text-amber-300 mb-4 font-medium">
              Tamil Nadu's Most Trusted
            </p>
            <h1 className="font-serif text-4xl md:text-6xl lg:text-7xl mb-6 leading-tight">
              Premium Firecrackers
              <br />
              <span className="text-amber-300">for Every Celebration</span>
            </h1>
            <p className="text-white/80 text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
              Kannan Pattasu Kadai — bringing the brilliance of Sivakasi to your doorstep since 1999.
              Lighting up Diwali, weddings, and festivals across Tamil Nadu.
            </p>
          </div>
        </section>

        {/* ── Stats ── */}
        <section className="py-14 bg-[#3E4A34]">
          <div className="max-w-5xl mx-auto px-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              {stats.map((s, i) => (
                <div key={i}>
                  <div className="font-serif text-3xl md:text-5xl text-amber-300 mb-2">{s.value}</div>
                  <div className="text-white/60 text-xs md:text-sm tracking-wider uppercase">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Our Story ── */}
        <section className="py-16 md:py-24">
          <div className="max-w-3xl mx-auto px-6 text-center">
            <p className="text-[10px] tracking-[0.35em] uppercase text-[#7A8F63] mb-4 font-bold">
              Our Story
            </p>
            <h2 className="font-serif text-2xl md:text-4xl mb-8 leading-relaxed text-[#3E4A34]">
              Born from the Heart of Tamil Nadu's Fireworks Heritage
            </h2>
            <p className="text-[#3E4A34]/60 leading-relaxed mb-6 text-sm md:text-base">
              Founded in 1999, Kannan Pattasu Kadai was built on a single, burning passion — to bring the finest, most spectacular firecrackers to every home in Tamil Nadu. We source directly from the master craftsmen of Sivakasi, ensuring that every product that reaches you is of the highest quality.
            </p>
            <p className="text-[#3E4A34]/60 leading-relaxed text-sm md:text-base">
              From grand weddings and temple festivals to intimate Diwali family celebrations, we have been the most trusted name in firecrackers across Tamil Nadu for over two decades. We don't just sell firecrackers — we deliver joy, memories, and the magic of light.
            </p>
          </div>
        </section>

        {/* ── Quality Section ── */}
        <section className="py-16 md:py-24 bg-white">
          <div className="max-w-5xl mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 items-center">
              <div className="aspect-square overflow-hidden rounded-2xl shadow-2xl w-full max-w-sm mx-auto md:max-w-none">
                <img
                  src="/images/firecracker-quality.png"
                  alt="Premium Sivakasi Firecrackers"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <p className="text-[10px] tracking-[0.35em] uppercase text-[#7A8F63] mb-4 font-bold">Sivakasi's Finest</p>
                <h3 className="font-serif text-2xl md:text-4xl mb-6 text-[#3E4A34]">Uncompromising Quality, Every Burst</h3>
                <p className="text-[#3E4A34]/60 mb-6 leading-relaxed text-sm md:text-base">
                  Our commitment to quality begins at the source. We work exclusively with licensed manufacturers in Sivakasi — the "Little Japan" of India — who have perfected the craft of fireworks over generations.
                </p>
                <p className="text-[#3E4A34]/60 leading-relaxed text-sm md:text-base">
                  Every batch is tested for consistency, brightness, and safety before it reaches our shelves. From our iconic Flower Pots and Chakra Wheels to our grand Sky Rockets and Color Fountains — each product is a masterpiece of light and colour.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  {["BIS Certified", "Sivakasi Direct", "Safe & Legal", "Eco Friendly"].map(tag => (
                    <span key={tag} className="px-4 py-1.5 bg-[#F4F6F1] border border-[#DDE5D3] rounded-full text-xs text-[#3E4A34]/70 font-medium">{tag}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Values ── */}
        <section className="py-16 md:py-24 bg-[#F4F6F1]">
          <div className="max-w-5xl mx-auto px-6">
            <div className="text-center mb-12">
              <p className="text-[10px] tracking-[0.35em] uppercase text-[#7A8F63] mb-3 font-bold">Why Choose Us</p>
              <h2 className="font-serif text-2xl md:text-4xl text-[#3E4A34]">Built on Trust, Lit with Passion</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {values.map((v, i) => (
                <div
                  key={i}
                  className="bg-white border border-[#DDE5D3] rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#7A8F63]/10 flex items-center justify-center mb-5">
                    <v.icon className="w-5 h-5 text-[#7A8F63]" />
                  </div>
                  <h4 className="font-serif text-lg text-[#3E4A34] mb-3">{v.title}</h4>
                  <p className="text-sm text-[#3E4A34]/60 leading-relaxed">{v.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA ── */}
        <section className="py-16 md:py-24 bg-[#3E4A34] text-center">
          <div className="max-w-2xl mx-auto px-6">
            <h2 className="font-serif text-2xl md:text-4xl text-white mb-6">
              Ready to Light Up Your Celebration?
            </h2>
            <p className="text-white/60 mb-10 leading-relaxed text-sm md:text-base">
              Browse our full collection of premium firecrackers — from sparklers and flower pots to sky-high rockets. Delivered safely to your door across Tamil Nadu.
            </p>
            <a
              href="/shop"
              className="inline-flex items-center gap-2 px-8 py-4 bg-amber-400 text-[#3E4A34] rounded-xl font-bold text-sm tracking-widest uppercase hover:bg-amber-300 transition-all shadow-lg"
            >
              <Sparkles className="w-4 h-4" /> Shop All Firecrackers
            </a>
          </div>
        </section>

      </main>
      <Footer />
    </div>
  );
}
