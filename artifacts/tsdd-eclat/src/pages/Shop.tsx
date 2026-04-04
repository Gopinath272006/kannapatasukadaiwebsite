import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { products } from '@/data/products';
import ProductCard from '@/components/product/ProductCard';

export default function Shop() {
  return (
    <div className="min-h-[100dvh] flex flex-col">
      <Navbar />
      <main className="flex-1 pt-32 pb-24 bg-background">
        <div className="container mx-auto px-4 md:px-8">
          <h1 className="font-serif text-4xl md:text-5xl mb-12">Shop All</h1>
          
          <div className="flex flex-col md:flex-row gap-12">
            {/* Filters Sidebar */}
            <aside className="w-full md:w-64 flex-shrink-0">
              <div className="sticky top-32 space-y-10">
                <div>
                  <h3 className="text-sm font-medium tracking-widest uppercase mb-4 pb-2 border-b border-border">Category</h3>
                  <ul className="space-y-3">
                    {['All', 'Dresses', 'Outerwear', 'Pants', 'Knitwear', 'Tops', 'Skirts'].map(cat => (
                      <li key={cat}>
                        <label className="flex items-center gap-3 cursor-pointer group">
                          <input type="checkbox" className="rounded-sm border-border text-primary focus:ring-primary accent-primary w-4 h-4" defaultChecked={cat === 'All'} />
                          <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">{cat}</span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div>
                  <h3 className="text-sm font-medium tracking-widest uppercase mb-4 pb-2 border-b border-border">Collection</h3>
                  <ul className="space-y-3">
                    {['Evening Reverie', 'Daily Luxe', 'The Occasion Edit', 'Statement Silhouettes'].map(col => (
                      <li key={col}>
                        <label className="flex items-center gap-3 cursor-pointer group">
                          <input type="checkbox" className="rounded-sm border-border text-primary focus:ring-primary accent-primary w-4 h-4" />
                          <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">{col}</span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div>
                  <h3 className="text-sm font-medium tracking-widest uppercase mb-4 pb-2 border-b border-border">Color</h3>
                  <div className="flex flex-wrap gap-2">
                    {['#F7F1EE', '#E8D8D1', '#2A2A2A', '#B47A67', '#1A1A1A', '#C8927D'].map(hex => (
                      <button 
                        key={hex} 
                        className="w-6 h-6 rounded-full border border-border hover:scale-110 transition-transform"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </aside>
            
            {/* Product Grid */}
            <div className="flex-1">
              <div className="flex justify-between items-center mb-8">
                <p className="text-sm text-muted-foreground">{products.length} Products</p>
                <select className="text-sm bg-transparent border-none outline-none text-foreground cursor-pointer p-2">
                  <option>Sort by: Featured</option>
                  <option>Sort by: Price (Low to High)</option>
                  <option>Sort by: Price (High to Low)</option>
                  <option>Sort by: Newest</option>
                </select>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
                {products.map((product, i) => (
                  <ProductCard key={product.id} product={product} index={i} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
