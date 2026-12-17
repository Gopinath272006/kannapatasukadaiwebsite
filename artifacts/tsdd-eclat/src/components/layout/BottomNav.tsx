import { Link, useLocation } from 'wouter';
import { Home, Store, Info, MessageCircle, ShoppingBag } from 'lucide-react';
import { useCart } from '@/context/CartContext';

const navItems = [
  { href: '/', icon: Home, label: 'Home' },
  { href: '/shop', icon: Store, label: 'Shop' },
  { href: '/about', icon: Info, label: 'About' },
  { href: '/contact', icon: MessageCircle, label: 'Contact' },
  { href: '/cart', icon: ShoppingBag, label: 'Bag' },
];

export default function BottomNav() {
  const [location] = useLocation();
  const { cartCount } = useCart();
  const isCartOrCheckout = location === '/cart' || location === '/checkout';

  if (isCartOrCheckout) return null;

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-50"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="bg-white/95 backdrop-blur-xl border-t border-gray-100 shadow-[0_-4px_24px_rgba(0,0,0,0.02)]">
        <div className="flex items-stretch justify-around h-[68px] pb-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              (item.href === '/'
                ? location === '/'
                : location.startsWith(item.href));

            return (
              <Link
                key={item.href + item.label}
                href={item.href}
                data-testid={`bottom-nav-${item.label.toLowerCase()}`}
                className={`flex-1 flex flex-col items-center justify-center gap-1.5 transition-colors duration-200 ${
                  isActive ? 'text-[#7A8F63]' : 'text-[#6B7A90]'
                }`}
              >
                <div className="relative">
                  <Icon
                    className="w-6 h-6"
                    strokeWidth={isActive ? 2 : 1.75}
                  />
                  {item.label === 'Bag' && cartCount > 0 && (
                    <div className="absolute -top-1.5 -right-2.5 bg-[#7A8F63] text-white text-[11px] font-medium min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center border-2 border-white shadow-sm leading-none">
                      {cartCount}
                    </div>
                  )}
                </div>
                <span className="text-[12px] font-medium tracking-tight">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
