import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { CheckCircle2, Package, Truck, ShieldCheck, ArrowRight } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] },
  }),
};

interface OrderData {
  orderNumber: string;
  items: { productId: string; name: string; price: number; image: string; color: string; size: string; quantity: number }[];
  checkout: {
    firstName: string;
    lastName: string;
    email: string;
    address: string;
    apartment?: string;
    city: string;
    state: string;
    zip: string;
    country: string;
    shippingMethod: string;
  };
  orderTotal: number;
  shippingCost: number;
  placedAt: string;
}

const STEPS = [
  { icon: CheckCircle2, label: 'Order Placed', status: 'done' },
  { icon: Package, label: 'Processing', status: 'current' },
  { icon: Truck, label: 'Shipped', status: 'upcoming' },
  { icon: ShieldCheck, label: 'Delivered', status: 'upcoming' },
];

export default function OrderConfirmation() {
  const [order, setOrder] = useState<OrderData | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem('eclat_order');
    if (raw) {
      try { setOrder(JSON.parse(raw)); } catch (_) {}
    }
  }, []);

  const placedDate = order?.placedAt
    ? new Date(order.placedAt).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
    : '';

  const estimatedDelivery = order?.placedAt
    ? (() => {
        const d = new Date(order.placedAt);
        const days = order.checkout?.shippingMethod === 'overnight' ? 1 : order.checkout?.shippingMethod === 'express' ? 3 : 7;
        d.setDate(d.getDate() + days);
        return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
      })()
    : '';

  return (
    <div className="min-h-screen bg-[#F7F1EE]">
      <Navbar />

      <div className="pt-28 pb-20">
        <div className="max-w-3xl mx-auto px-4 md:px-8">

          {/* Success Header */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="text-center mb-12"
          >
            {/* Animated check circle */}
            <div className="flex justify-center mb-8">
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 18, delay: 0.1 }}
                className="w-20 h-20 rounded-full bg-[#B47A67]/10 border border-[#B47A67]/20 flex items-center justify-center"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.3 }}
                >
                  <CheckCircle2 className="w-10 h-10 text-[#B47A67]" strokeWidth={1.5} />
                </motion.div>
              </motion.div>
            </div>

            <p className="text-xs tracking-widest uppercase text-[#B47A67] mb-3">Thank You</p>
            <h1 className="font-serif text-4xl md:text-5xl text-[#8E5E4F] mb-4 leading-tight">
              Your Order is Confirmed
            </h1>
            <p className="text-[#8E5E4F]/60 max-w-md mx-auto leading-relaxed">
              We've received your order and will begin preparing it with care.
              {order?.checkout?.email && (
                <> A confirmation has been sent to <strong className="text-[#8E5E4F]">{order.checkout.email}</strong>.</>
              )}
            </p>

            {order && (
              <div className="inline-flex items-center gap-3 mt-6 px-6 py-3 bg-[#FBF6F3] border border-[#E8D8D1] rounded-sm">
                <span className="text-xs tracking-widest uppercase text-[#8E5E4F]/50">Order</span>
                <span className="font-mono text-sm font-semibold text-[#8E5E4F] tracking-wider">#{order.orderNumber}</span>
              </div>
            )}
          </motion.div>

          {/* Order Progress */}
          <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={1} className="mb-10">
            <div className="bg-[#FBF6F3] border border-[#E8D8D1] rounded-sm p-6 md:p-8">
              <h2 className="font-serif text-lg text-[#8E5E4F] mb-8">Order Status</h2>
              <div className="relative">
                {/* Progress line */}
                <div className="absolute top-5 left-5 right-5 h-px bg-[#E8D8D1] hidden md:block" />
                <div className="absolute top-5 left-5 w-1/4 h-px bg-[#B47A67] hidden md:block" />

                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  {STEPS.map((step, i) => {
                    const Icon = step.icon;
                    return (
                      <motion.div
                        key={step.label}
                        variants={fadeUp}
                        initial="hidden"
                        animate="visible"
                        custom={i * 0.15 + 1.2}
                        className="flex flex-col items-center text-center gap-3"
                      >
                        <div className={`relative z-10 w-10 h-10 rounded-full border-2 flex items-center justify-center transition-colors ${
                          step.status === 'done'
                            ? 'bg-[#B47A67] border-[#B47A67]'
                            : step.status === 'current'
                              ? 'bg-[#FBF6F3] border-[#B47A67]'
                              : 'bg-[#FBF6F3] border-[#E8D8D1]'
                        }`}>
                          <Icon className={`w-4 h-4 ${step.status === 'done' ? 'text-white' : step.status === 'current' ? 'text-[#B47A67]' : 'text-[#8E5E4F]/30'}`} strokeWidth={1.5} />
                        </div>
                        <span className={`text-xs tracking-wider uppercase ${step.status === 'upcoming' ? 'text-[#8E5E4F]/35' : 'text-[#8E5E4F]'}`}>
                          {step.label}
                        </span>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {estimatedDelivery && (
                <p className="mt-8 text-center text-sm text-[#8E5E4F]/60">
                  Estimated delivery: <span className="text-[#8E5E4F] font-medium">{estimatedDelivery}</span>
                </p>
              )}
            </div>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
            {/* Order Items */}
            {order && (
              <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={2} className="bg-[#FBF6F3] border border-[#E8D8D1] rounded-sm p-6">
                <h3 className="font-serif text-lg text-[#8E5E4F] mb-5 pb-4 border-b border-[#E8D8D1]">Items Ordered</h3>
                <div className="space-y-4">
                  {order.items.map(item => (
                    <div key={`${item.productId}-${item.color}-${item.size}`} className="flex gap-3">
                      <div className="relative w-14 h-18 flex-shrink-0 rounded-sm overflow-hidden bg-[#F7F1EE]">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#8E5E4F] text-white text-[9px] rounded-full flex items-center justify-center">
                          {item.quantity}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-[#8E5E4F] font-medium truncate">{item.name}</p>
                        <p className="text-xs text-[#8E5E4F]/50 mt-0.5">{item.color} · {item.size}</p>
                        <p className="text-sm text-[#8E5E4F] mt-1">${(item.price * item.quantity).toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-5 pt-4 border-t border-[#E8D8D1] space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-[#8E5E4F]/60">Shipping</span>
                    <span className="text-[#8E5E4F]">{order.shippingCost === 0 ? 'Free' : `$${order.shippingCost}`}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-serif text-base text-[#8E5E4F]">Total</span>
                    <span className="font-serif text-xl text-[#8E5E4F]">${order.orderTotal.toFixed(2)}</span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Shipping Info */}
            {order?.checkout && (
              <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={2.5} className="bg-[#FBF6F3] border border-[#E8D8D1] rounded-sm p-6">
                <h3 className="font-serif text-lg text-[#8E5E4F] mb-5 pb-4 border-b border-[#E8D8D1]">Shipping Details</h3>
                <div className="space-y-4">
                  <InfoRow label="Name" value={`${order.checkout.firstName} ${order.checkout.lastName}`} />
                  <InfoRow label="Email" value={order.checkout.email} />
                  <InfoRow label="Address" value={[order.checkout.address, order.checkout.apartment, order.checkout.city, order.checkout.state, order.checkout.zip, order.checkout.country].filter(Boolean).join(', ')} />
                  <InfoRow
                    label="Shipping"
                    value={order.checkout.shippingMethod === 'overnight' ? 'Overnight Delivery' : order.checkout.shippingMethod === 'express' ? 'Express (2–3 days)' : 'Standard (5–7 days)'}
                  />
                  {placedDate && <InfoRow label="Placed" value={placedDate} />}
                </div>
              </motion.div>
            )}
          </div>

          {/* No order data fallback */}
          {!order && (
            <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={2} className="bg-[#FBF6F3] border border-[#E8D8D1] rounded-sm p-8 text-center mb-10">
              <p className="text-[#8E5E4F]/60 mb-2">Your order has been placed successfully.</p>
              <p className="text-xs text-[#8E5E4F]/40">Order details would appear here for a real transaction.</p>
            </motion.div>
          )}

          {/* CTA Buttons */}
          <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={3.5} className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/shop"
              className="flex items-center justify-center gap-2 px-8 py-4 bg-[#B47A67] text-white text-sm tracking-widest uppercase hover:bg-[#A86F5C] transition-colors duration-300"
              data-testid="link-continue-shopping"
            >
              Continue Shopping
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/"
              className="flex items-center justify-center gap-2 px-8 py-4 border border-[#B47A67] text-[#B47A67] text-sm tracking-widest uppercase hover:bg-[#B47A67]/5 transition-colors duration-300"
              data-testid="link-home"
            >
              Return Home
            </Link>
          </motion.div>

          {/* Brand Footer Note */}
          <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={4} className="text-center mt-14">
            <div className="w-px h-10 bg-[#E4C7BC] mx-auto mb-6" />
            <p className="font-serif text-2xl text-[#8E5E4F]/60 italic">"Grace in every detail."</p>
            <p className="text-xs tracking-widest uppercase text-[#8E5E4F]/35 mt-3">— TSDD Eclat</p>
          </motion.div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[9px] tracking-widest uppercase text-[#8E5E4F]/40 mb-0.5">{label}</p>
      <p className="text-sm text-[#8E5E4F]">{value}</p>
    </div>
  );
}
