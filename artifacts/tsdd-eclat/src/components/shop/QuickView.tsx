import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Product } from "@/lib/types";
import { useCart } from "@/context/CartContext";

interface QuickViewProps {
  product: Product;
  open: boolean;
  onClose: () => void;
}

export function QuickView({ product, open, onClose }: QuickViewProps) {
  const { addToCart } = useCart();
  const defaultSize = (product.sizes && product.sizes[0]) || (product.variants && product.variants[0]) || "One Size";
  const [selectedSize, setSelectedSize] = useState(defaultSize);

  const handleAdd = () => {
    addToCart({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image || (product.images && product.images[0]) || '',
      color: '',
      size: selectedSize,
      quantity: 1,
    });
    onClose();
  };

  const availableSizes = product.sizes || product.variants || [];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-[#FBF6F3] border border-[#DDE5D3] p-0 overflow-hidden" aria-describedby="quick-view-desc">
        <DialogTitle className="sr-only">{product.name}</DialogTitle>
        <div className="grid grid-cols-1 sm:grid-cols-2">
          <div className="aspect-square bg-white overflow-hidden">
            <img
              src={product.image || (product.images && product.images[0]) || ''}
              alt={product.name}
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
            />
          </div>
          <div className="p-6 sm:p-8 flex flex-col justify-center">
            <div className="text-[10px] tracking-widest uppercase text-[#3E4A34]/50 mb-2">{product.brand || 'KANNAN PATTASU KADAI'}</div>
            <h2 className="font-serif text-xl sm:text-2xl text-[#3E4A34] mb-1">{product.name}</h2>
            {product.weight && <div className="text-xs text-[#3E4A34]/50 mb-3">{product.weight}</div>}
            <p id="quick-view-desc" className="text-sm text-[#3E4A34]/60 leading-relaxed mb-6 line-clamp-3">{product.description}</p>

            {availableSizes.length > 0 && (
              <div className="mb-4">
                <div className="text-xs text-[#3E4A34]/50 mb-2 uppercase tracking-wider">Size</div>
                <div className="flex flex-wrap gap-2">
                  {availableSizes.map(v => (
                    <button
                      key={v}
                      onClick={() => setSelectedSize(v)}
                      className={`px-3 py-1.5 rounded-sm text-xs border transition-all ${selectedSize === v
                        ? "border-[#7A8F63] bg-[#7A8F63] text-white"
                        : "border-[#DDE5D3] text-[#3E4A34] hover:border-[#7A8F63]"
                        }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 mb-6">
              <span className="text-xl font-medium text-[#3E4A34]">₹{(Number(product.price) || 0).toFixed(2)}</span>
              {product.originalPrice && Number(product.originalPrice) > Number(product.price) && (
                <span className="text-sm text-[#3E4A34]/40 line-through">₹{Number(product.originalPrice).toFixed(2)}</span>
              )}
            </div>

            <button
              onClick={handleAdd}
              disabled={product.inStock === false}
              className="w-full flex items-center justify-center gap-2 bg-[#7A8F63] text-white py-3 text-sm tracking-widest uppercase hover:bg-[#A86F5C] transition-colors disabled:opacity-50"
            >
              <ShoppingBag className="h-4 w-4" />
              {product.inStock === false ? 'Out of Stock' : 'Add to Cart'}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
