import { createContext, useContext, useState, ReactNode, useEffect } from 'react';

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  color: string;
  size: string;
  quantity: number;
  rating?: number;
  reviews?: number;
  originalPrice?: number;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (productId: string, color: string, size: string) => void;
  updateQuantity: (productId: string, color: string, size: string, quantity: number) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (isOpen: boolean) => void;
  cartTotal: number;
  cartCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem('kannan pattasu kadai_cart');
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        // images are stripped on save; they'll be re-fetched from Firebase
        setItems(parsed);
      }
    } catch (e) {
      console.warn('Cart restore failed, resetting.', e);
      localStorage.removeItem('kannan pattasu kadai_cart');
    }
  }, []);

  useEffect(() => {
    try {
      // Strip image field before saving — Firebase Storage URLs can be very long
      // and easily exceed the ~5 MB localStorage quota when many items are added.
      const slim = items.map(({ image: _img, ...rest }) => rest);
      localStorage.setItem('kannan pattasu kadai_cart', JSON.stringify(slim));
    } catch (e) {
      // Quota exceeded or storage unavailable — silently ignore.
      // The in-memory cart still works for the current session.
      console.warn('Cart could not be persisted to localStorage:', e);
    }
  }, [items]);

  const addToCart = (newItem: CartItem) => {
    setItems(prev => {
      const existingItem = prev.find(
        item => item.productId === newItem.productId && item.color === newItem.color && item.size === newItem.size
      );
      if (existingItem) {
        return prev.map(item =>
          item.productId === newItem.productId && item.color === newItem.color && item.size === newItem.size
            ? { ...item, quantity: item.quantity + newItem.quantity }
            : item
        );
      }
      return [...prev, newItem];
    });
  };

  const removeFromCart = (productId: string, color: string, size: string) => {
    setItems(prev => prev.filter(
      item => !(item.productId === productId && item.color === color && item.size === size)
    ));
  };

  const updateQuantity = (productId: string, color: string, size: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId, color, size);
      return;
    }
    setItems(prev => prev.map(
      item => item.productId === productId && item.color === color && item.size === size
        ? { ...item, quantity }
        : item
    ));
  };

  const clearCart = () => {
    setItems([]);
  };

  const cartTotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
  const cartCount = items.reduce((count, item) => count + item.quantity, 0);

  return (
    <CartContext.Provider value={{
      items,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      isCartOpen,
      setIsCartOpen,
      cartTotal,
      cartCount
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
