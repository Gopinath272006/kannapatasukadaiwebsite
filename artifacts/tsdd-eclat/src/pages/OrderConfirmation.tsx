import { useEffect, useState } from 'react';
import { Link, useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { CheckCircle2, Package, Truck, ShieldCheck, ArrowRight, MapPin, CreditCard, Calendar } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { getOrder, subscribeToOrder } from '@/lib/orders';
import { printInvoice } from '@/lib/invoice';
import type { Order } from '@/lib/types';
import TrackingAnimation from '@/components/order/TrackingAnimation';
import { Printer } from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.1, ease: "easeOut" as const },
  }),
};

export default function OrderConfirmation() {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [location] = useLocation();

  useEffect(() => {
    const storedOrderId = sessionStorage.getItem('last_order_id');
    const orderIdFromUrl = new URLSearchParams(window.location.search).get('id');
    const id = orderIdFromUrl || storedOrderId;

    if (id) {
      const unsubscribe = subscribeToOrder(id, (data) => {
        setOrder(data);
        setLoading(false);
      });
      return () => unsubscribe();
    }
    setLoading(false);
    return undefined;
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F6F1] flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-[#7A8F63] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F6F1]">
      <Navbar />

      <div className="pt-28 pb-20">
        <div className="max-w-4xl mx-auto px-4 md:px-8">

          {/* Success Header */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="text-center mb-12"
          >
            <div className="flex justify-center mb-8">
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 18, delay: 0.1 }}
                className="w-20 h-20 rounded-full bg-[#7A8F63]/10 border border-[#7A8F63]/20 flex items-center justify-center"
              >
                <CheckCircle2 className="w-10 h-10 text-[#7A8F63]" strokeWidth={1.5} />
              </motion.div>
            </div>

            <p className="text-[10px] tracking-[0.3em] uppercase text-[#7A8F63] mb-3 font-medium">Thank You</p>
            <h1 className="font-serif text-4xl md:text-5xl text-[#3E4A34] mb-4">Your Order is Placed</h1>
            <p className="text-[#3E4A34]/60 max-w-md mx-auto text-sm leading-relaxed">
              We've received your order and will begin preparing it with care. 
              A confirmation email has been sent to <span className="text-[#3E4A34] font-medium">{order?.email}</span>.
            </p>

            {order && (
              <div className="flex flex-col items-center gap-4 mt-8">
                <div className="inline-flex items-center gap-4 px-8 py-3 bg-white border border-[#DDE5D3] rounded-full shadow-sm">
                  <span className="text-[10px] tracking-widest uppercase text-[#3E4A34]/40">Order Number</span>
                  <span className="font-mono text-sm font-semibold text-[#3E4A34]">#{order.orderId}</span>
                </div>
                <button 
                  onClick={() => printInvoice(order)}
                  className="flex items-center gap-2 text-[10px] tracking-widest uppercase text-[#7A8F63] hover:text-[#3E4A34] transition-colors font-bold"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Download Invoice
                </button>
              </div>
            )}
          </motion.div>

          {/* Tracking Animation */}
          <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={1} className="mb-12">
            <div className="bg-white border border-[#DDE5D3] rounded-2xl p-8 md:p-12 shadow-sm">
              <div className="flex items-center justify-between mb-10">
                <h2 className="font-serif text-xl text-[#3E4A34]">Track Your Order</h2>
                <div className="px-3 py-1 bg-[#F4F6F1] rounded-full text-[10px] uppercase tracking-widest text-[#7A8F63] font-semibold border border-[#DDE5D3]">
                  {order?.orderStatus || 'Pending'}
                </div>
              </div>

              <TrackingAnimation status={order?.orderStatus || 'Payment Pending'} />
            </div>
          </motion.div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* Order Items */}
            <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={2} className="lg:col-span-2 bg-white border border-[#DDE5D3] rounded-2xl p-6 md:p-8 shadow-sm">
              <h3 className="font-serif text-lg text-[#3E4A34] mb-6 flex items-center gap-2">
                <Package className="w-5 h-5 text-[#7A8F63]" /> Order Summary
              </h3>
              <div className="space-y-6">
                {order?.items.map((item, i) => (
                  <div key={i} className="flex gap-4 pb-6 border-b border-[#F4F6F1] last:border-0 last:pb-0">
                    <div className="w-20 h-24 bg-[#F4F6F1] rounded-lg overflow-hidden flex-shrink-0">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 flex flex-col justify-between py-1">
                      <div>
                        <h4 className="text-[#3E4A34] font-medium text-sm mb-1">{item.name}</h4>
                        <p className="text-[10px] uppercase tracking-widest text-[#3E4A34]/40">
                          {item.size} {item.color ? `· ${item.color}` : ''}
                        </p>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[#3E4A34]/60 text-xs">Qty: {item.quantity}</span>
                        <span className="text-[#3E4A34] font-medium">₹{(item.price * item.quantity).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 pt-6 border-t border-[#F4F6F1] space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-[#3E4A34]/60">Subtotal</span>
                  <span className="text-[#3E4A34]">₹{order?.subtotal.toLocaleString()}</span>
                </div>
                {order?.discount && order.discount > 0 ? (
                  <div className="flex justify-between text-sm">
                    <span className="text-[#3E4A34]/60">Discount</span>
                    <span className="text-green-600">-₹{order.discount.toLocaleString()}</span>
                  </div>
                ) : null}
                <div className="flex justify-between text-sm">
                  <span className="text-[#3E4A34]/60">Shipping</span>
                  <span className="text-[#3E4A34]">{order?.shipping === 0 ? 'Free' : `₹${order?.shipping}`}</span>
                </div>
                <div className="flex justify-between items-center pt-4 border-t border-[#F4F6F1]">
                  <span className="font-serif text-xl text-[#3E4A34]">Total Amount</span>
                  <span className="font-serif text-2xl text-[#7A8F63]">₹{order?.total.toLocaleString()}</span>
                </div>
              </div>
            </motion.div>

            {/* Sidebar Info */}
            <div className="space-y-8">
              {/* Shipping Address */}
              <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={2.5} className="bg-white border border-[#DDE5D3] rounded-2xl p-6 shadow-sm">
                <h3 className="font-serif text-lg text-[#3E4A34] mb-4 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-[#7A8F63]" /> Shipping
                </h3>
                <div className="text-sm text-[#3E4A34]/70 leading-relaxed">
                  <p className="font-medium text-[#3E4A34] mb-1">{order?.customerName}</p>
                  <p>{order?.address}</p>
                  <p>{order?.city}, {order?.state} {order?.pincode}</p>
                  <p className="mt-2 text-[#3E4A34]/40">{order?.phone}</p>
                </div>
              </motion.div>

              {/* Payment & Date */}
              <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={3} className="bg-white border border-[#DDE5D3] rounded-2xl p-6 shadow-sm">
                <div className="space-y-6">
                  <div>
                    <h3 className="font-serif text-lg text-[#3E4A34] mb-4 flex items-center gap-2">
                      <CreditCard className="w-5 h-5 text-[#7A8F63]" /> Payment
                    </h3>
                    <p className="text-sm text-[#3E4A34]/70 uppercase tracking-widest">{order?.paymentMethod}</p>
                    <p className="text-[10px] text-green-600 font-medium mt-1 uppercase tracking-widest">
                      {order?.orderStatus === 'Payment Pending' ? 'Processing' : 'Confirmed'}
                    </p>
                  </div>
                  <div className="pt-6 border-t border-[#F4F6F1]">
                    <h3 className="font-serif text-lg text-[#3E4A34] mb-4 flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-[#7A8F63]" /> Date
                    </h3>
                    <p className="text-sm text-[#3E4A34]/70">
                      {order?.createdAt ? new Date((order.createdAt as any).seconds * 1000).toLocaleDateString('en-IN', {
                        day: 'numeric', month: 'long', year: 'numeric'
                      }) : '—'}
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Actions */}
          <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={3.5} className="mt-16 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/shop" className="w-full sm:w-auto px-10 py-4 bg-[#3E4A34] text-white rounded-xl text-sm font-medium tracking-widest uppercase hover:bg-[#7A8F63] transition-all text-center shadow-lg shadow-[#3E4A34]/20">
              Continue Shopping
            </Link>
            <Link href="/profile?tab=orders" className="w-full sm:w-auto px-10 py-4 border border-[#DDE5D3] text-[#3E4A34] rounded-xl text-sm font-medium tracking-widest uppercase hover:bg-white transition-all text-center">
              View My Orders
            </Link>
          </motion.div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
