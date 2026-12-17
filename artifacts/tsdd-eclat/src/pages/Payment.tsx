import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ArrowLeft, Lock, CreditCard, ShieldCheck, Smartphone, CheckCircle, AlertTriangle } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import Navbar from '@/components/layout/Navbar';
import { generateOrderId, createOrder, createRazorpayOrder, submitRazorpaySuccess, submitPaymentConfirmation, buildUpiLink, getStoreSettings } from '@/lib/orders';
import { loadRazorpayScript } from '@/lib/razorpay';
import { compressImageToBase64 } from '@/lib/imageCompression';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.5, delay: i * 0.08, ease: "easeOut" as const } }),
};

export default function Payment() {
  const { items, cartTotal, clearCart } = useCart();
  const [, setLocation] = useLocation();

  const checkoutRaw = sessionStorage.getItem('kannan pattasu kadai_checkout');
  const checkout = checkoutRaw ? JSON.parse(checkoutRaw) : null;
  const shippingCost = checkout?.shippingCost ?? 0;
  // Apply any promo code discount here if it exists in sessionStorage, currently we assume it's just base + shipping
  const discount = checkout?.discount ?? 0;
  const orderTotal = Math.max(0, cartTotal - discount) + shippingCost;

  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'upi'>('razorpay');
  const [transactionId, setTransactionId] = useState('');
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);

  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');

  const [storeSettings, setStoreSettings] = useState({ upiId: '', upiPayeeName: 'Kannan Pattasu Kadai' });

  useEffect(() => {
    let cancelled = false;
    getStoreSettings().then((data) => {
      if (!cancelled && data) {
        setStoreSettings({ upiId: data.upiId || '', upiPayeeName: data.upiPayeeName || 'Kannan Pattasu Kadai' });
      }
    }).catch(() => {});
    return () => { cancelled = true; };
  }, []);

  const handleRazorpay = async (oid: string) => {
    const loaded = await loadRazorpayScript();
    if (!loaded) { setError('Failed to load payment gateway. Please try again.'); setIsProcessing(false); return; }

    const rzpOrder = await createRazorpayOrder(oid);
    const options = {
      key: rzpOrder.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency || 'INR',
      order_id: rzpOrder.razorpayOrderId,
      name: 'Kannan Pattasu Kadai',
      description: `Order ${oid}`,
      handler: async (response: any) => {
        try {
          await submitRazorpaySuccess(oid, {
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });
          sessionStorage.setItem('last_order_id', oid);
          sessionStorage.setItem('kannan pattasu kadai_order', JSON.stringify({ orderNumber: oid, items, checkout, orderTotal, shippingCost, placedAt: new Date().toISOString() }));
          clearCart();
          setLocation('/order-confirmation');
        } catch (err: any) { setError(err.message || 'Payment verification failed.'); setIsProcessing(false); }
      },
      prefill: { name: checkout?.firstName + " " + checkout?.lastName, email: checkout?.email, contact: checkout?.phone },
      theme: { color: '#7A8F63' },
      modal: { ondismiss: () => { setIsProcessing(false); } }
    };
    const rzp = new (window as any).Razorpay(options);
    rzp.on('payment.failed', (response: any) => { setError(response.error.description || 'Payment failed.'); rzp.close(); setIsProcessing(false); });
    rzp.open();
  };



  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkout || items.length === 0) return;
    if (paymentMethod === 'upi' && !transactionId.trim()) { setError('Transaction ID is required for UPI payments.'); return; }
    
    setIsProcessing(true); setError('');

    try {
      const oid = generateOrderId();
      const orderItems = items.map(i => ({ id: i.productId, name: i.name, price: i.price, image: i.image || '', size: i.size || 'Single', color: i.color || '', quantity: i.quantity }));
      const orderData = {
        orderId: oid,
        customerName: `${checkout.firstName} ${checkout.lastName}`,
        email: checkout.email,
        phone: checkout.phone,
        address: checkout.address,
        city: checkout.city,
        state: checkout.state,
        pincode: checkout.zip,
        items: orderItems,
        subtotal: cartTotal,
        discount,
        shipping: shippingCost,
        total: orderTotal,
        paymentMethod: paymentMethod === 'upi' ? 'Manual UPI' as const : 'Razorpay' as const,
        orderStatus: 'Payment Pending' as const,
      };

      const orderIdFromServer = await createOrder(orderData);

      if (paymentMethod === 'razorpay') {
        await handleRazorpay(orderIdFromServer);
      } else {
        let screenshotUrl = '';
        if (screenshotFile) {
          try {
            screenshotUrl = await compressImageToBase64(screenshotFile, 800, 1000, 0.7);
          } catch(err) { console.error("Screenshot upload failed", err); }
        }
        await submitPaymentConfirmation(orderIdFromServer, transactionId.trim(), screenshotUrl);
        sessionStorage.setItem('last_order_id', orderIdFromServer);
        sessionStorage.setItem('kannan pattasu kadai_order', JSON.stringify({ orderNumber: orderIdFromServer, items, checkout, orderTotal, shippingCost, placedAt: new Date().toISOString() }));
        clearCart();
        setLocation('/order-confirmation');
      }
    } catch (err: any) { setError(err.message || 'Failed to place order.'); setIsProcessing(false); }
  };

  if (!checkout || items.length === 0) {
    return <div className="min-h-screen bg-[#F4F6F1] pt-40 text-center"><p className="text-[#3E4A34] mb-4">Your cart is empty or missing details.</p><Link href="/shop" className="text-sm underline text-[#7A8F63]">Return to Shop</Link></div>;
  }

  const upiLink = storeSettings.upiId ? buildUpiLink(storeSettings.upiId, storeSettings.upiPayeeName, orderTotal, 'ODR') : '';

  return (
    <div className="min-h-screen bg-[#F4F6F1]">
      <Navbar />
      <div className="pt-24 pb-2 border-b border-[#DDE5D3]"><div className="max-w-6xl mx-auto px-4 md:px-8 py-3"><nav className="flex items-center gap-2 text-xs tracking-widest uppercase text-[#3E4A34]/60"><Link href="/shop" className="hover:text-[#7A8F63] transition-colors">Shop</Link><ChevronRight className="w-3 h-3" /><Link href="/checkout" className="hover:text-[#7A8F63] transition-colors">Checkout</Link><ChevronRight className="w-3 h-3" /><span className="text-[#7A8F63]">Payment</span><ChevronRight className="w-3 h-3 opacity-30" /><span className="opacity-30">Confirmation</span></nav></div></div>

      <div className="max-w-6xl mx-auto px-4 md:px-8 py-10 md:py-16">
        <form onSubmit={handleSubmit}><div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-10 lg:gap-16">
          <div className="space-y-10">
            <motion.div variants={fadeUp} initial="hidden" animate="visible">
              <Link href="/checkout" className="inline-flex items-center gap-2 text-sm text-[#3E4A34]/60 hover:text-[#7A8F63] transition-colors mb-8"><ArrowLeft className="w-4 h-4" /> Return to checkout</Link>
              <h1 className="font-serif text-3xl md:text-4xl text-[#3E4A34] mb-1">Payment Method</h1><p className="text-sm text-[#3E4A34]/60 tracking-wide">All transactions are secure and encrypted.</p>
            </motion.div>

            <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={0.5} className="bg-[#FBF6F3] border border-[#DDE5D3] rounded-sm px-5 py-4 flex items-center justify-between gap-4">
              <div className="min-w-0"><p className="text-xs tracking-widest uppercase text-[#3E4A34]/50 mb-1">Shipping to</p><p className="text-sm text-[#3E4A34] truncate">{checkout.firstName} {checkout.lastName} · {checkout.address}, {checkout.city}</p></div>
              <Link href="/checkout" className="text-xs tracking-widest uppercase text-[#7A8F63] hover:opacity-80">Edit</Link>
            </motion.div>

            <motion.section variants={fadeUp} initial="hidden" animate="visible" custom={1} className="space-y-4">
              <label className={`flex items-center gap-4 p-5 rounded-sm border cursor-pointer transition-all ${paymentMethod === 'razorpay' ? 'border-[#7A8F63] bg-[#7A8F63]/5' : 'border-[#DDE5D3] bg-white/40'}`}>
                <input type="radio" name="payment" checked={paymentMethod === 'razorpay'} onChange={() => setPaymentMethod('razorpay')} className="accent-[#7A8F63] w-4 h-4" />
                <CreditCard className={`w-6 h-6 ${paymentMethod === 'razorpay' ? 'text-[#7A8F63]' : 'text-[#3E4A34]/40'}`} />
                <div><div className="text-sm font-medium text-[#3E4A34]">Pay with Online Payment</div><div className="text-xs text-[#3E4A34]/60 mt-0.5">Cards, UPI, Net Banking via Razorpay</div></div>
              </label>

              <label className={`flex items-center gap-4 p-5 rounded-sm border cursor-pointer transition-all ${paymentMethod === 'upi' ? 'border-[#7A8F63] bg-[#7A8F63]/5' : 'border-[#DDE5D3] bg-white/40'}`}>
                <input type="radio" name="payment" checked={paymentMethod === 'upi'} onChange={() => setPaymentMethod('upi')} className="accent-[#7A8F63] w-4 h-4" />
                <Smartphone className={`w-6 h-6 ${paymentMethod === 'upi' ? 'text-[#7A8F63]' : 'text-[#3E4A34]/40'}`} />
                <div><div className="text-sm font-medium text-[#3E4A34]">Manual UPI Payment</div><div className="text-xs text-[#3E4A34]/60 mt-0.5">Scan QR or use any UPI app</div></div>
              </label>

              <AnimatePresence>
                {paymentMethod === 'upi' && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                    <div className="p-6 border border-[#DDE5D3] rounded-sm bg-white mt-2 space-y-6">
                      <div className="text-center">
                        <p className="text-sm text-[#3E4A34] mb-4">Scan the QR code below using your UPI app (GPay, PhonePe, Paytm) to pay <strong>₹{orderTotal.toFixed(2)}</strong></p>
                        {storeSettings.upiId ? <img src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(upiLink)}`} alt="UPI QR Code" className="w-40 h-40 mx-auto border border-[#DDE5D3] rounded-sm mb-4" /> : <div className="text-[#3E4A34]/40 text-sm py-4">UPI ID not configured in admin settings.</div>}
                        <p className="text-xs text-[#3E4A34]/60 font-mono bg-[#F4F6F1] py-2 rounded-sm">{storeSettings.upiId || 'Not Configured'}</p>
                      </div>
                      <div className="space-y-4 pt-4 border-t border-[#DDE5D3]">
                        <div>
                          <label className="block text-xs tracking-widest uppercase text-[#3E4A34]/70 mb-2">Transaction ID / UTR <span className="text-[#7A8F63]">*</span></label>
                          <input type="text" value={transactionId} onChange={e => setTransactionId(e.target.value)} placeholder="e.g. 123456789012" className="w-full bg-white/60 border border-[#DDE5D3] focus:border-[#7A8F63] rounded-sm px-4 py-3 text-sm text-[#3E4A34] placeholder:text-[#3E4A34]/30 focus:outline-none transition-colors" />
                        </div>
                        <div>
                          <label className="block text-xs tracking-widest uppercase text-[#3E4A34]/70 mb-2">Payment Screenshot (Optional)</label>
                          <input type="file" accept="image/*" onChange={e => setScreenshotFile(e.target.files?.[0] || null)} className="w-full text-sm text-[#3E4A34]/60 file:mr-4 file:py-2 file:px-4 file:rounded-sm file:border-0 file:text-xs file:font-semibold file:bg-[#7A8F63]/10 file:text-[#7A8F63] hover:file:bg-[#7A8F63]/20" />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.section>

            <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={3} className="pb-8">
              {error && <div className="mb-4 bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-sm text-sm flex gap-3"><AlertTriangle className="w-5 h-5 shrink-0" />{error}</div>}
              <button type="submit" disabled={isProcessing} className="w-full py-4 bg-[#7A8F63] text-white text-sm tracking-widest uppercase hover:bg-[#A86F5C] transition-colors duration-300 flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed">
                {isProcessing ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Lock className="w-4 h-4" /> {paymentMethod === 'razorpay' ? 'Proceed to Secure Payment' : 'Confirm UPI Payment'} · ₹{orderTotal.toFixed(2)}</>}
              </button>
              <div className="flex items-center justify-center gap-2 mt-4"><ShieldCheck className="w-4 h-4 text-[#3E4A34]/40" /><span className="text-xs text-[#3E4A34]/50 tracking-wide">256-bit SSL · PCI-DSS Compliant · Secured</span></div>
            </motion.div>
          </div>

          <motion.aside variants={fadeUp} initial="hidden" animate="visible" custom={1} className="lg:sticky lg:top-28 h-fit">
            <div className="bg-[#FBF6F3] border border-[#DDE5D3] rounded-sm p-6 md:p-8">
              <h3 className="font-serif text-xl text-[#3E4A34] mb-6 pb-4 border-b border-[#DDE5D3]">Order Summary</h3>
              <div className="space-y-5 mb-6">
                {items.map(item => (
                  <div key={`${item.productId}-${item.color}-${item.size}`} className="flex gap-4">
                    <div className="relative w-16 h-20 flex-shrink-0 rounded-sm overflow-hidden bg-[#F4F6F1]"><img src={item.image} alt={item.name} className="w-full h-full object-cover" /><span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-[#3E4A34] text-white text-[10px] rounded-full flex items-center justify-center font-medium">{item.quantity}</span></div>
                    <div className="flex-1 min-w-0"><p className="text-sm font-medium text-[#3E4A34] truncate">{item.name}</p><p className="text-xs text-[#3E4A34]/55 mt-1">{item.color} · {item.size}</p><p className="text-sm text-[#3E4A34] mt-2 font-medium">₹{(item.price * item.quantity).toFixed(2)}</p></div>
                  </div>
                ))}
              </div>
              <div className="border-t border-[#DDE5D3] pt-5 space-y-3">
                <div className="flex justify-between"><span className="text-sm text-[#3E4A34]/60">Subtotal</span><span className="text-sm text-[#3E4A34]">₹{cartTotal.toFixed(2)}</span></div>
                {discount > 0 && <div className="flex justify-between text-green-600"><span className="text-sm">Discount</span><span className="text-sm">-₹{discount.toFixed(2)}</span></div>}
                <div className="flex justify-between"><span className="text-sm text-[#3E4A34]/60">Shipping</span><span className="text-sm text-[#3E4A34]">{shippingCost === 0 ? 'Free' : `₹${shippingCost}`}</span></div>
              </div>
              <div className="border-t border-[#DDE5D3] mt-5 pt-5 flex justify-between items-center"><span className="font-serif text-lg text-[#3E4A34]">Total</span><span className="font-serif text-2xl text-[#3E4A34]">₹{orderTotal.toFixed(2)}</span></div>
            </div>
          </motion.aside>
        </div></form>
      </div>
    </div>
  );
}
