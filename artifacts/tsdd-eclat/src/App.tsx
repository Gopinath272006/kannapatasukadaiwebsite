import { useState, useEffect } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { ScrollToTop } from "@/components/layout/ScrollToTop";
import BottomNav from "@/components/layout/BottomNav";
import { AdminPanel } from "@/pages/admin/AdminPanel";
import { SearchProvider } from "@/context/SearchContext";
import SearchOverlay from "@/components/ui/SearchOverlay";

import Home from "@/pages/Home";
import Shop from "@/pages/Shop";
import ProductDetail from "@/pages/ProductDetail";
import Collections from "@/pages/Collections";
import CollectionDetail from "@/pages/CollectionDetail";
import Catalog from "@/pages/Catalog";
import About from "@/pages/About";
import Journal from "@/pages/Journal";
import Contact from "@/pages/Contact";
import FAQ from "@/pages/FAQ";
import SizeGuide from "@/pages/SizeGuide";
import Checkout from "@/pages/Checkout";
import Profile from "@/pages/Profile";
import MyOrders from "@/pages/MyOrders";
import Cart from "@/pages/Cart";

import OrderConfirmation from "@/pages/OrderConfirmation";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/shop" component={Shop} />
      <Route path="/new-arrivals" component={Shop} />
      <Route path="/products/:id" component={ProductDetail} />
      <Route path="/product/:id" component={ProductDetail} />
      <Route path="/collections" component={Collections} />
      <Route path="/collections/:slug" component={CollectionDetail} />
      <Route path="/catalog" component={Catalog} />
      <Route path="/about" component={About} />
      <Route path="/journal" component={Journal} />
      <Route path="/contact" component={Contact} />
      <Route path="/faq" component={FAQ} />
      <Route path="/size-guide" component={SizeGuide} />
      <Route path="/checkout" component={Checkout} />
      <Route path="/profile" component={Profile} />
      <Route path="/my-orders" component={MyOrders} />
      <Route path="/cart" component={Cart} />
      <Route path="/order-confirmation" component={OrderConfirmation} />
      <Route path="/admin" component={AdminPanel} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [isAdmin, setIsAdmin] = useState(() => window.location.hash.startsWith("#/admin"));

  useEffect(() => {
    const onHash = () => setIsAdmin(window.location.hash.startsWith("#/admin"));
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // Render admin panel if hash starts with #/admin
  if (isAdmin) {
    return <AdminPanel />;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <SearchProvider>
          <CartProvider>
            <WishlistProvider>
              <TooltipProvider>
                <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
                  <ScrollToTop />
                  {/* Add pb-16 on mobile to prevent content hiding behind bottom nav */}
                  <div className="pb-16 md:pb-0">
                    <Router />
                  </div>
                  <BottomNav />
                  <SearchOverlay />
                </WouterRouter>
                <Toaster />
              </TooltipProvider>
            </WishlistProvider>
          </CartProvider>
        </SearchProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
