import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { Link, useLocation } from 'wouter';
import { Package, ChevronRight, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { subscribeToUserOrders } from '@/lib/orders';
import type { Order } from '@/lib/types';

const STATUS_COLORS: Record<string, string> = {
  Delivered: 'bg-green-100 text-green-700',
  Shipped: 'bg-purple-100 text-purple-700',
  Processing: 'bg-blue-100 text-blue-700',
  'Payment Pending': 'bg-amber-100 text-amber-700',
  'Under Verification': 'bg-amber-100 text-amber-700',
  Verified: 'bg-green-100 text-green-700',
  Rejected: 'bg-red-100 text-red-700',
  Cancelled: 'bg-red-100 text-red-700',
};

export default function MyOrders() {
  const { user, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Redirect to profile to sign in if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      setLocation('/profile');
    }
  }, [user, authLoading, setLocation]);

  useEffect(() => {
    if (!user?.uid) return;

    setLoading(true);
    const unsubscribe = subscribeToUserOrders(user.uid, (data) => {
      setOrders(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user?.uid]);

  if (authLoading || (loading && user)) {
    return (
      <div className="min-h-screen bg-[#F4F6F1] flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-[#7A8F63]/30 border-t-[#7A8F63] rounded-full animate-spin" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!user) return null; // Will redirect

  return (
    <div className="min-h-screen bg-[#F4F6F1] flex flex-col">
      <Navbar />

      <main className="flex-1 py-24 md:py-32 px-4">
        <div className="max-w-4xl mx-auto w-full">
          <div className="mb-8">
            <Link href="/profile">
              <a className="inline-flex items-center gap-2 text-sm text-[#3E4A34]/60 hover:text-[#7A8F63] transition-colors mb-6">
                <ArrowLeft className="w-4 h-4" /> Back to Profile
              </a>
            </Link>
            <h1 className="font-serif text-3xl md:text-4xl text-[#3E4A34] mb-2">My Orders</h1>
            <p className="text-[#3E4A34]/60 text-sm">View and track your order history</p>
          </div>

          {orders.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-[#DDE5D3] rounded-sm p-12 text-center"
            >
              <div className="w-20 h-20 bg-[#F4F6F1] rounded-full flex items-center justify-center mx-auto mb-6">
                <Package className="w-10 h-10 text-[#3E4A34]/40" />
              </div>
              <h2 className="font-serif text-2xl text-[#3E4A34] mb-3">No orders yet</h2>
              <p className="text-[#3E4A34]/60 text-sm mb-8 max-w-sm mx-auto">
                Looks like you haven't made your first purchase. Discover our latest collections.
              </p>
              <Link href="/shop">
                <button className="bg-[#7A8F63] text-white px-8 py-3.5 text-sm tracking-widest uppercase rounded-sm hover:bg-[#A86F5C] transition-colors">
                  Start Shopping
                </button>
              </Link>
            </motion.div>
          ) : (
            <div className="space-y-6">
              {orders.map((order, idx) => {
                const date = order.createdAt?.toDate
                  ? order.createdAt.toDate()
                  : typeof order.createdAt?.seconds === 'number'
                  ? new Date(order.createdAt.seconds * 1000)
                  : new Date(order.createdAt || Date.now());
                
                return (
                  <motion.div
                    key={order.id || order.orderId}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="bg-white border border-[#DDE5D3] rounded-sm overflow-hidden"
                  >
                    {/* Order Header */}
                    <div className="bg-[#F4F6F1]/50 border-b border-[#DDE5D3] p-4 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="grid grid-cols-2 md:flex gap-6 md:gap-12 text-sm">
                        <div>
                          <p className="text-[#3E4A34]/60 text-xs uppercase tracking-wider mb-1">Order ID</p>
                          <p className="font-medium text-[#3E4A34]">{order.orderId}</p>
                        </div>
                        <div>
                          <p className="text-[#3E4A34]/60 text-xs uppercase tracking-wider mb-1">Date</p>
                          <p className="text-[#3E4A34]">{format(date, 'MMM dd, yyyy')}</p>
                        </div>
                        <div>
                          <p className="text-[#3E4A34]/60 text-xs uppercase tracking-wider mb-1">Total</p>
                          <p className="font-medium text-[#3E4A34]">₹{order.total.toFixed(2)}</p>
                        </div>
                      </div>
                      <div>
                        <span className={`inline-flex px-3 py-1 text-xs font-medium rounded-full ${STATUS_COLORS[order.orderStatus] || 'bg-gray-100 text-gray-700'}`}>
                          {order.orderStatus}
                        </span>
                      </div>
                    </div>

                    {/* Order Items */}
                    <div className="p-4 md:p-6">
                      <div className="space-y-4">
                        {order.items.map((item, i) => (
                          <div key={i} className="flex gap-4 items-center">
                            <div className="w-16 h-16 md:w-20 md:h-20 bg-[#F4F6F1] rounded-sm overflow-hidden shrink-0">
                              {item.image ? (
                                <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <Package className="w-6 h-6 text-[#3E4A34]/30" />
                                </div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="text-sm font-medium text-[#3E4A34] truncate">{item.name}</h4>
                              <p className="text-xs text-[#3E4A34]/60 mt-1">
                                Qty: {item.quantity} 
                                {item.size && item.size !== 'Single' ? ` · Size: ${item.size}` : ''}
                                {item.color ? ` · Color: ${item.color}` : ''}
                              </p>
                            </div>
                            <div className="text-sm font-medium text-[#3E4A34] whitespace-nowrap">
                              ₹{(item.price * item.quantity).toFixed(2)}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
