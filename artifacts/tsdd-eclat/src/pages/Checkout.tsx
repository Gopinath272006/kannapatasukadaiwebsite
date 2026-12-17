import { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, ShieldCheck, CreditCard, Smartphone, AlertTriangle, CheckCircle2, ChevronRight, ArrowLeft, Sparkles, Plus, Paperclip, Package, Share2, Navigation, Ticket, MapPin } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import Navbar from '@/components/layout/Navbar';
import AnnouncementBar from '@/components/home/AnnouncementBar';

import { validatePromoCode, calculateDiscount } from '@/lib/promoCode';
import { fetchStorefrontCatalog } from '@/lib/apiClient';
import { compressImageToBase64 } from '@/lib/imageCompression';
import { generateOrderId, createOrder, createRazorpayOrder, submitPaymentConfirmation, submitRazorpaySuccess, buildUpiLink, getStoreSettings } from '@/lib/orders';
import { loadRazorpayScript } from '@/lib/razorpay';
import LocationPicker from '@/components/checkout/LocationPicker';
import CheckoutSummary from '@/components/checkout/CheckoutSummary';
import { useAuth } from '@/context/AuthContext';
import { getUserProfile, updateUserProfile, addSavings } from '@/lib/user';
import AddressMapModal from '@/components/profile/AddressMapModal';
import { QuickView } from '@/components/shop/QuickView';

const cls = "w-full bg-white/60 border border-[#DDE5D3] rounded-sm px-4 py-3 text-sm text-[#3E4A34] placeholder:text-[#3E4A34]/30 focus:outline-none focus:border-[#7A8F63] transition-colors";
const lbl = "block text-xs tracking-widest uppercase text-[#3E4A34]/70 mb-2";

function Field({ label, error, ...props }: any) {
  return (
    <div>
      <label className={lbl}>{label}{props.required && <span className="text-[#7A8F63] ml-1">*</span>}</label>
      <input className={`${cls} ${error ? 'border-red-400' : ''}`} {...props} />
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}

function SectionHead({ n, title }: { n: string; title: string }) {
  return (
    <div className="flex items-center gap-4 mb-6">
      <span className="font-serif text-4xl text-[#E4C7BC] leading-none">{n}</span>
      <div><h2 className="font-serif text-xl text-[#3E4A34]">{title}</h2><div className="w-8 h-px bg-[#C8927D] mt-1" /></div>
    </div>
  );
}

export default function Checkout() {
  const { items, cartTotal, updateQuantity, removeFromCart, clearCart, addToCart } = useCart();
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  // Promo
  const [promoInput, setPromoInput] = useState('');
  const [promoCode, setPromoCode] = useState<any>(null);
  const [promoError, setPromoError] = useState('');
  const [promoLoading, setPromoLoading] = useState(false);
  const [availableOffers, setAvailableOffers] = useState<any[]>([]);

  // Firebase settings & related products
  const [storeSettings, setStoreSettings] = useState({ minOrderAmount: 0, upiId: '', upiPayeeName: 'Kannan Pattasu Kadai' });
  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);

  // Form & Address Modal
  const [form, setForm] = useState({ email: '', firstName: '', lastName: '', phone: '', address: '', city: '', state: '', zip: '', saveInfo: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [locationSet, setLocationSet] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);

  // Payment
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'upi'>('upi');
  const [transactionId, setTransactionId] = useState('');
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);

  // Status
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState<'form' | 'success' | 'failed'>('form');
  const [orderId, setOrderId] = useState('');
  const [qvProduct, setQvProduct] = useState<any>(null);

  const discount = promoCode ? calculateDiscount(cartTotal, promoCode) : 0;
  const total = Math.max(0, cartTotal - discount);
  const isBelowMin = storeSettings.minOrderAmount > 0 && cartTotal < storeSettings.minOrderAmount;
  const upiLink = storeSettings.upiId ? buildUpiLink(storeSettings.upiId, storeSettings.upiPayeeName, total, 'ODR') : '';

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [settings, catalog] = await Promise.all([
          getStoreSettings(),
          fetchStorefrontCatalog(),
        ]);
        if (cancelled) return;
        if (settings) {
          setStoreSettings({
            minOrderAmount: settings.minOrderAmount || 0,
            upiId: settings.upiId || '',
            upiPayeeName: settings.upiPayeeName || 'Kannan Pattasu Kadai',
          });
        }
        setAvailableOffers((catalog.offers || []).filter((o: any) => o.active && o.code));
        setRelatedProducts((catalog.products || []).slice(0, 5));
      } catch {
        // Ignore load failures
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // Pre-fill form with user profile
  useEffect(() => {
    if (user) {
      const loadProfile = async () => {
        try {
          const profile = await getUserProfile(user.uid, user.email || '', user.displayName || '');
          setForm(p => ({
            ...p,
            email: p.email || profile.email || '',
            firstName: p.firstName || profile.displayName?.split(' ')[0] || '',
            lastName: p.lastName || profile.displayName?.split(' ').slice(1).join(' ') || '',
            phone: p.phone || profile.phoneNumber || '',
            address: p.address || profile.address?.street || '',
            city: p.city || profile.address?.city || '',
            state: p.state || profile.address?.state || '',
            zip: p.zip || profile.address?.zipCode || ''
          }));
        } catch (err) {
          console.error("Failed to load user profile", err);
        }
      };
      loadProfile();
    }
  }, [user]);

  const handleApplyPromo = async (code: string = promoInput) => {
    setPromoError(''); setPromoLoading(true);
    try {
      const result = await validatePromoCode(code);
      if (!result) { setPromoError('Invalid or expired promo code'); setPromoCode(null); }
      else if (result.minOrderAmount && cartTotal < result.minOrderAmount) { setPromoError(`Minimum order ₹${result.minOrderAmount} required`); setPromoCode(null); }
      else { setPromoCode(result); setPromoInput(code); setPromoError(''); }
    } catch { setPromoError('Failed to validate. Try again.'); }
    setPromoLoading(false);
  };

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm(p => ({ ...p, [k]: val }));
    if (errors[k]) setErrors(p => { const n = { ...p }; delete n[k]; return n; });
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.email.trim()) e.email = 'Required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email';
    if (!form.firstName.trim()) e.firstName = 'Required';
    if (!form.lastName.trim()) e.lastName = 'Required';
    if (!form.address.trim()) e.address = 'Required';
    if (!form.city.trim()) e.city = 'Required';
    if (!form.state.trim()) e.state = 'Required';
    if (!form.zip.trim()) e.zip = 'Required';
    return e;
  };

  const handleRazorpay = async (oid: string) => {
    const loaded = await loadRazorpayScript();
    if (!loaded) { setError('Failed to load payment gateway.'); setIsProcessing(false); return; }
    const rzpOrder = await createRazorpayOrder(oid);
    const options = {
      key: rzpOrder.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency || 'INR',
      order_id: rzpOrder.razorpayOrderId,
      name: 'Kannan Pattasu Kadai', description: `Order ${oid}`,
      handler: async (response: any) => {
        try {
          await submitRazorpaySuccess(oid, {
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });
          sessionStorage.setItem('last_order_id', oid);
          if (user) {
            if (discount > 0) await addSavings(user.uid, discount).catch(console.error);
            await updateUserProfile(user.uid, {
              displayName: `${form.firstName} ${form.lastName}`.trim(),
              phoneNumber: form.phone,
              address: {
                id: 'default',
                label: 'Home',
                name: `${form.firstName} ${form.lastName}`.trim(),
                phone: form.phone,
                street: form.address,
                fullAddress: form.address,
                city: form.city,
                state: form.state,
                zipCode: form.zip,
                country: 'India'
              }
            }).catch(console.error);
          }
          setOrderId(oid); clearCart(); setStep('success');
        } catch (err: any) { setError(err.message || 'Verification failed.'); setIsProcessing(false); }
      },
      prefill: { name: `${form.firstName} ${form.lastName}`, email: form.email, contact: form.phone },
      theme: { color: '#7A8F63' },
      modal: { ondismiss: () => setIsProcessing(false) }
    };
    const rzp = new (window as any).Razorpay(options);
    rzp.on('payment.failed', (r: any) => { setError(r.error.description || 'Payment failed.'); setStep('failed'); rzp.close(); setIsProcessing(false); });
    rzp.open();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isBelowMin || items.length === 0) return;
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    if (paymentMethod === 'upi' && !transactionId.trim()) { setError('Transaction ID is required.'); return; }
    setIsProcessing(true); setError('');
    try {
      const oid = generateOrderId();
      const orderItems = items.map(i => ({ id: i.productId, name: i.name, price: i.price, size: i.size || 'Single', color: i.color || '', quantity: i.quantity }));
      const orderIdFromServer = await createOrder({
        orderId: oid,
        userId: user?.uid,
        customerName: `${form.firstName} ${form.lastName}`,
        email: form.email, phone: form.phone, address: form.address,
        city: form.city, state: form.state, pincode: form.zip,
        items: orderItems as any, subtotal: cartTotal, discount, shipping: 0, total,
        promoCode: promoCode?.code,
        paymentMethod: paymentMethod === 'upi' ? 'Manual UPI' : 'Razorpay',
        orderStatus: 'Payment Pending',
      });
      if (paymentMethod === 'razorpay') {
        await handleRazorpay(orderIdFromServer);
      } else {
        let screenshotUrl = '';
        if (screenshotFile) {
          try {
            screenshotUrl = await compressImageToBase64(screenshotFile, 800, 1000, 0.7);
          } catch { /* ignore */ }
        }
        await submitPaymentConfirmation(orderIdFromServer, transactionId.trim(), screenshotUrl);
        sessionStorage.setItem('last_order_id', orderIdFromServer);
        if (user) {
          if (discount > 0) await addSavings(user.uid, discount).catch(console.error);
          await updateUserProfile(user.uid, {
            displayName: `${form.firstName} ${form.lastName}`.trim(),
            phoneNumber: form.phone,
            address: {
              id: 'default',
              label: 'Home',
              name: `${form.firstName} ${form.lastName}`.trim(),
              phone: form.phone,
              street: form.address,
              fullAddress: form.address,
              city: form.city,
              state: form.state,
              zipCode: form.zip,
              country: 'India'
            }
          }).catch(console.error);
        }
        setOrderId(orderIdFromServer); clearCart(); setStep('success');
      }
    } catch (err: any) { setError(err.message || 'Failed to place order.'); setIsProcessing(false); }
  };

  // ── Success Screen ──────────────────────────────────────────────
  if (step === 'success') {
    return (
      <div className="min-h-screen bg-[#F4F6F1]">
        <Navbar />
        <div className="flex items-center justify-center min-h-screen px-6">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-md w-full text-center bg-white border border-[#DDE5D3] rounded-sm p-10 shadow-lg">
            <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-6" />
            <h1 className="font-serif text-3xl text-[#3E4A34] mb-3">Order Placed!</h1>
            <p className="text-[#3E4A34]/60 text-sm mb-2">Your order <strong>{orderId}</strong> has been placed successfully.</p>
            <p className="text-[#3E4A34]/50 text-xs mb-8">{paymentMethod === 'upi' ? 'We are verifying your payment. You will receive a confirmation shortly.' : 'Your payment was successful.'}</p>
            <Link href="/shop"><button className="w-full py-3.5 bg-[#7A8F63] text-white text-sm tracking-widest uppercase hover:bg-[#A86F5C] transition-colors">Continue Shopping</button></Link>
          </motion.div>
        </div>
      </div>
    );
  }

  // ── Failed Screen ───────────────────────────────────────────────
  if (step === 'failed') {
    return (
      <div className="min-h-screen bg-[#F4F6F1]">
        <Navbar />
        <div className="flex items-center justify-center min-h-screen px-6">
          <div className="max-w-md w-full text-center bg-white border border-[#DDE5D3] rounded-sm p-10 shadow-lg">
            <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-6" />
            <h1 className="font-serif text-3xl text-[#3E4A34] mb-3">Payment Failed</h1>
            <p className="text-[#3E4A34]/60 text-sm mb-8">{error || 'Something went wrong. Please try again.'}</p>
            <button onClick={() => { setStep('form'); setError(''); }} className="w-full py-3.5 bg-[#7A8F63] text-white text-sm tracking-widest uppercase hover:bg-[#A86F5C] transition-colors">Try Again</button>
          </div>
        </div>
      </div>
    );
  }

  // ── Main Checkout Form ──────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#F4F6F1] pb-[100px] md:pb-[120px]">
      <div className="md:hidden"><AnnouncementBar /></div>
      <div className="hidden md:block"><Navbar /></div>


      <div className="max-w-6xl mx-auto md:mt-24 md:px-6">

        <form id="checkout-form" onSubmit={handleSubmit} className="md:grid md:grid-cols-12 md:gap-8 items-start">
          {/* LEFT SIDE: Items & Offers */}
          <div className="md:col-span-7 space-y-4">
            {/* TOP HEADER (Mobile App Style) */}
            <div className="bg-white px-4 py-3 shadow-sm sticky top-0 z-30 md:static md:rounded-2xl border border-[#DDE5D3]/50 flex items-center justify-between cursor-pointer" onClick={() => setShowAddressModal(true)}>
              <div className="flex items-center gap-3">
                <Link href="/shop" onClick={(e) => e.stopPropagation()}>
                  <button className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-50 text-[#3E4A34]">
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                </Link>
                <div>
                  <p className="text-[10px] text-[#3E4A34]/60 uppercase tracking-wider font-semibold">Delivery in 2-3 Days</p>
                  <h2 className="text-sm font-bold text-[#3E4A34] flex items-center gap-1">
                    to {form.firstName ? `${form.firstName}'s` : 'Your'} Address <ChevronRight className="w-3 h-3" />
                  </h2>
                  <p className="text-xs text-[#3E4A34]/60 line-clamp-1 max-w-[200px] md:max-w-full">{form.address ? `${form.address}, ${form.city}` : 'Add a delivery address'}</p>
                </div>
              </div>
              <button className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-[#3E4A34]">
                <MapPin className="w-4 h-4" />
              </button>
            </div>

            {/* SAVINGS BANNER */}
            {(discount > 0 || promoCode) && (
              <div className="bg-gradient-to-r from-[#FBF6F3] to-[#F4F6F1] p-3 text-sm font-semibold text-[#7A8F63] flex items-center gap-2 border border-[#DDE5D3]/50 md:rounded-2xl">
                <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center shadow-sm">
                  <Sparkles className="w-3 h-3 text-[#C8A96E]" />
                </div>
                You saved ₹{discount.toFixed(2)} with offers
              </div>
            )}

            <div className="space-y-4 p-3 md:p-0">
              {/* ITEMS CARD */}
              <div className="bg-white rounded-[20px] p-4 shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-[#DDE5D3]/30">
                <div className="space-y-5">
                  {items.map((item, idx) => (
                    <div key={`${item.productId}-${item.size}-${item.color}-${idx}`} className="flex gap-3">
                      <div className="w-14 h-14 rounded-xl bg-[#FBF6F3] border border-[#DDE5D3] overflow-hidden shrink-0">
                        <img src={item.image || 'https://via.placeholder.com/150'} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <div className="w-3 h-3 flex items-center justify-center rounded-[3px] border border-green-500 bg-green-50">
                            <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                          </div>
                          <h3 className="font-bold text-[#3E4A34] text-sm leading-tight line-clamp-2">{item.name}</h3>
                        </div>
                        <p className="text-[11px] text-[#3E4A34]/60">{item.size && `Size: ${item.size}`} {item.color && `| Color: ${item.color}`}</p>
                        <p className="text-[11px] text-[#7A8F63] font-medium mt-1 cursor-pointer hover:underline">Edit ‣</p>
                      </div>
                      <div className="flex flex-col items-end gap-2 shrink-0">
                        {/* Zomato style + - button */}
                        <div className="flex items-center bg-[#FBF6F3] border border-[#7A8F63]/30 rounded-lg shadow-sm overflow-hidden h-7">
                          <button type="button" onClick={() => updateQuantity(item.productId, item.color as string, item.size as string, item.quantity - 1)} className="w-7 h-full flex items-center justify-center text-[#7A8F63] font-medium hover:bg-white transition-colors">−</button>
                          <span className="w-5 text-center text-xs font-bold text-[#3E4A34]">{item.quantity}</span>
                          <button type="button" onClick={() => updateQuantity(item.productId, item.color as string, item.size as string, item.quantity + 1)} className="w-7 h-full flex items-center justify-center text-[#7A8F63] font-medium hover:bg-white transition-colors">+</button>
                        </div>
                        <p className="text-sm font-semibold text-[#3E4A34]">₹{(item.price * item.quantity).toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <Link href="/shop">
                  <button type="button" className="w-full mt-5 py-3 border border-dashed border-[#7A8F63]/30 rounded-xl text-sm font-bold text-[#7A8F63] flex items-center justify-center gap-2 hover:bg-[#FBF6F3] transition-colors">
                    <Plus className="w-4 h-4" /> Add more items
                  </button>
                </Link>

                <div className="flex gap-2 mt-4 overflow-x-auto pb-1 scrollbar-hide">
                  <button type="button" className="shrink-0 flex items-center gap-2 px-4 py-2 bg-white border border-[#DDE5D3] rounded-full text-xs font-medium text-[#3E4A34] hover:bg-gray-50 whitespace-nowrap">
                    <Paperclip className="w-3.5 h-3.5" /> Add a note for the store
                  </button>
                  <button type="button" className="shrink-0 flex items-center gap-2 px-4 py-2 bg-white border border-[#DDE5D3] rounded-full text-xs font-medium text-[#3E4A34] hover:bg-gray-50 whitespace-nowrap">
                    <Package className="w-3.5 h-3.5" /> Eco-friendly packaging
                  </button>
                </div>
              </div>

              {/* CROSS-SELL CARD */}
              <div className="bg-white rounded-[20px] p-4 shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-[#DDE5D3]/30 overflow-hidden">
                <h3 className="font-bold text-[#3E4A34] text-sm mb-4 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#7A8F63]" /> Complete your happiness
                </h3>
                <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0">
                  {relatedProducts.length > 0 ? relatedProducts.map((product, idx) => (
                    <div key={product.id} className="group relative">
                      <Link href={`/product/${product.id}`} className={`w-[130px] md:w-[160px] shrink-0 border border-[#DDE5D3]/30 rounded-2xl overflow-hidden ${['bg-[#F2F8FB]', 'bg-[#FDF6E3]', 'bg-[#EAF5F2]', 'bg-[#F9F0F4]'][idx % 4]} block transition-all hover:shadow-md`}>
                        <div className="h-[130px] md:h-[160px] relative overflow-hidden">
                          <img
                            src={product.images?.[0] || product.image || 'https://via.placeholder.com/200'}
                            alt={product.name}
                            className="w-full h-full object-cover mix-blend-multiply opacity-90 group-hover:scale-110 transition-transform duration-700"
                          />
                        </div>
                        <div className="p-3 bg-white/40 backdrop-blur-sm">
                          <h4 className="text-[11px] font-bold text-[#3E4A34] line-clamp-1">{product.name}</h4>
                          <p className="text-[10px] font-black text-[#7A8F63] mt-1">₹{product.price}</p>
                        </div>
                      </Link>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setQvProduct(product);
                        }}
                        className="absolute top-2 right-2 w-7 h-7 bg-white/90 backdrop-blur-sm rounded-lg shadow-sm text-[#7A8F63] flex items-center justify-center font-bold hover:bg-[#7A8F63] hover:text-white transition-all z-10 border border-[#DDE5D3]/50"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  )) : [1, 2, 3, 4].map((i) => (
                    <div key={i} className="group relative">
                      <div className={`w-[130px] md:w-[160px] shrink-0 border border-[#DDE5D3]/30 rounded-2xl overflow-hidden ${['bg-[#F2F8FB]', 'bg-[#FDF6E3]', 'bg-[#EAF5F2]', 'bg-[#F9F0F4]'][i % 4]} transition-all hover:shadow-md`}>
                        <div className="h-[130px] md:h-[160px] relative overflow-hidden">
                          <img
                            src={`https://images.unsplash.com/photo-${i === 1 ? '1598532163257-ba458cbca01d' : i === 2 ? '1611591437281-460bfbe1220a' : i === 3 ? '1596462502278-27bfdc403348' : '1523275335684-37898b6baf30'}?auto=format&fit=crop&q=80&w=200`}
                            alt="Accessory"
                            className="w-full h-full object-cover mix-blend-multiply opacity-90 group-hover:scale-110 transition-transform duration-700"
                          />
                        </div>
                        <div className="p-3 bg-white/40 backdrop-blur-sm">
                          <h4 className="text-[11px] font-bold text-[#3E4A34] line-clamp-1">{i === 1 ? 'Leather Belt' : i === 2 ? 'Classic Watch' : i === 3 ? 'Sunglasses' : 'Gold Ring'}</h4>
                          <p className="text-[10px] font-black text-[#7A8F63] mt-1">₹{i === 1 ? 899 : i === 2 ? 2499 : i === 3 ? 1299 : 4999}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="absolute top-2 right-2 w-7 h-7 bg-white/90 backdrop-blur-sm rounded-lg shadow-sm text-[#7A8F63] flex items-center justify-center font-bold hover:bg-[#7A8F63] hover:text-white transition-all z-10 border border-[#DDE5D3]/50"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* OFFERS CARD */}
              <div className="bg-white rounded-[20px] p-4 shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-[#DDE5D3]/30">
                {promoCode ? (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-green-50 flex items-center justify-center">
                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#3E4A34]">'{promoCode.code}' applied</p>
                        <p className="text-xs text-[#3E4A34]/60">₹{discount.toFixed(2)} savings</p>
                      </div>
                    </div>
                    <button type="button" onClick={() => setPromoCode(null)} className="text-xs font-bold text-red-500 uppercase tracking-widest hover:underline">Remove</button>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center gap-3 mb-3">
                      <Ticket className="w-5 h-5 text-[#7A8F63]" />
                      <h3 className="font-bold text-[#3E4A34] text-sm">Offers & Benefits</h3>
                    </div>
                    <div className="flex gap-2">
                      <input type="text" value={promoInput} onChange={e => setPromoInput(e.target.value.toUpperCase())} placeholder="Enter promo code" className="flex-1 bg-[#FBF6F3] border border-[#DDE5D3] rounded-xl px-4 py-3 text-sm text-[#3E4A34] outline-none focus:border-[#7A8F63] transition-colors placeholder:text-[#3E4A34]/40 uppercase" />
                      <button type="button" onClick={() => handleApplyPromo()} disabled={!promoInput || promoLoading} className="px-6 bg-white border border-[#7A8F63] text-[#7A8F63] rounded-xl text-xs font-bold uppercase tracking-widest disabled:opacity-50 hover:bg-[#FBF6F3] transition-colors">
                        {promoLoading ? '...' : 'Apply'}
                      </button>
                    </div>
                    {promoError && <p className="text-red-500 text-xs mt-2">{promoError}</p>}
                    {availableOffers.length > 0 && !promoCode && (
                      <div className="mt-4 space-y-3">
                        {availableOffers.slice(0, 2).map((offer, idx) => (
                          <div key={idx} className="flex items-center justify-between p-3 border border-[#DDE5D3]/50 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors" onClick={() => handleApplyPromo(offer.code)}>
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-[#7A8F63]/10 flex items-center justify-center text-[#7A8F63]">
                                <Ticket className="w-4 h-4" />
                              </div>
                              <div>
                                <p className="text-sm font-bold text-[#3E4A34]">{offer.title}</p>
                                <p className="text-xs text-[#3E4A34]/60">Save with '{offer.code}'</p>
                              </div>
                            </div>
                            <span className="text-[#7A8F63] text-xs font-bold uppercase">Apply</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT SIDE: Address & Payment */}
          <div className="md:col-span-5 space-y-4 sticky top-24">
            {/* DELIVERY ADDRESS */}
            <div className="bg-white rounded-[20px] p-4 shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-[#DDE5D3]/30">
              <h3 className="font-bold text-[#3E4A34] text-sm mb-4 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#7A8F63]" /> Delivery Location
              </h3>
              {form.address ? (
                <div className="border border-[#DDE5D3] rounded-xl p-4 flex gap-4 relative overflow-hidden bg-white group shadow-sm mb-6">
                  <div className="w-10 h-10 rounded-full bg-[#FBF6F3] flex items-center justify-center shrink-0 border border-[#DDE5D3]/50">
                    <MapPin className="w-5 h-5 text-[#7A8F63]" />
                  </div>
                  <div className="flex-1 pr-14">
                    <h4 className="text-sm font-bold text-[#3E4A34] truncate">{form.address}</h4>
                    <p className="text-xs text-[#3E4A34]/60 mt-1">{form.city}, {form.state} {form.zip}</p>
                  </div>
                  <button type="button" onClick={() => setShowAddressModal(true)} className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-[#7A8F63] uppercase tracking-widest hover:underline bg-white py-1 px-2 rounded-md">Change</button>
                </div>
              ) : (
                <button type="button" onClick={() => setShowAddressModal(true)} className="w-full py-5 border-2 border-dashed border-[#7A8F63]/40 bg-[#FBF6F3] rounded-xl flex flex-col items-center justify-center gap-2 hover:bg-[#F4F6F1] transition-colors mb-6 shadow-inner">
                  <div className="w-12 h-12 rounded-full bg-white shadow-sm border border-[#DDE5D3] flex items-center justify-center mb-1">
                    <MapPin className="w-6 h-6 text-[#7A8F63]" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#3E4A34]">Select Delivery Location</p>
                    <p className="text-xs text-[#3E4A34]/60 mt-0.5">Use the map to pick your address easily</p>
                  </div>
                </button>
              )}

              <div className="space-y-4">
                <h4 className="text-xs font-bold text-[#3E4A34] uppercase tracking-widest border-b border-[#DDE5D3]/50 pb-2 mb-3">Contact Details</h4>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="First Name" value={form.firstName} onChange={set('firstName')} placeholder="John" error={errors.firstName} required />
                  <Field label="Last Name" value={form.lastName} onChange={set('lastName')} placeholder="Doe" error={errors.lastName} required />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-1 gap-3">
                  <Field label="Phone Number" type="tel" value={form.phone} onChange={set('phone')} placeholder="+91 98765 43210" required />
                  <Field label="Email Address" type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" error={errors.email} required />
                </div>
                <div className="mt-4 pt-4 border-t border-[#DDE5D3]/50">
                  <h4 className="text-xs font-bold text-[#3E4A34] uppercase tracking-widest mb-3 opacity-60">Manual Address Details</h4>
                  <div className="space-y-3 opacity-80 focus-within:opacity-100 transition-opacity">
                    <Field label="Full Address / Flat No." value={form.address} onChange={set('address')} placeholder="123 Street Name, Flat No." error={errors.address} required />
                    <div className="grid grid-cols-3 gap-3">
                      <div className="col-span-1"><Field label="ZIP" value={form.zip} onChange={set('zip')} placeholder="560001" error={errors.zip} required /></div>
                      <div className="col-span-1"><Field label="City" value={form.city} onChange={set('city')} placeholder="City" error={errors.city} required /></div>
                      <div className="col-span-1"><Field label="State" value={form.state} onChange={set('state')} placeholder="State" error={errors.state} required /></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* PAYMENT METHODS */}
            <div className="bg-white rounded-[20px] p-4 shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-[#DDE5D3]/30">
              <h3 className="font-bold text-[#3E4A34] text-sm mb-3 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-[#7A8F63]" /> Payment Method
              </h3>
              <div className="space-y-3">
                {/* Manual UPI */}
                <div className={`border rounded-xl transition-all overflow-hidden ${paymentMethod === 'upi' ? 'border-[#7A8F63] bg-[#FBF6F3]' : 'border-[#DDE5D3] bg-white'}`}>
                  <label className="flex items-center gap-3 p-3 cursor-pointer">
                    <div className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center shrink-0 border border-[#DDE5D3]">
                      <Smartphone className={`w-4 h-4 ${paymentMethod === 'upi' ? 'text-[#7A8F63]' : 'text-[#3E4A34]/40'}`} />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-bold text-[#3E4A34]">Manual UPI Payment</div>
                      <div className="text-xs text-[#3E4A34]/50">GPay, PhonePe, Paytm QR</div>
                    </div>
                    <input type="radio" name="payment" checked={paymentMethod === 'upi'} onChange={() => setPaymentMethod('upi')} className="accent-[#7A8F63] w-4 h-4" />
                  </label>

                  {paymentMethod === 'upi' && (
                    <div className="p-4 border-t border-[#DDE5D3]/50 space-y-4">
                      <div className="text-center">
                        <p className="text-xs text-[#3E4A34] mb-3">Scan QR to pay <strong className="text-sm">₹{total.toFixed(2)}</strong></p>
                        {storeSettings.upiId ? (
                          <img
                            src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(upiLink)}`}
                            alt="UPI QR"
                            className="w-40 h-40 mx-auto border border-[#DDE5D3] rounded-xl bg-white p-2 mb-3 shadow-sm"
                          />
                        ) : (
                          <div className="text-[#3E4A34]/40 text-xs py-2">UPI ID not configured.</div>
                        )}
                        <p className="text-[10px] text-[#3E4A34]/60 font-mono bg-white py-1.5 px-3 rounded-full inline-block border border-[#DDE5D3] shadow-sm">
                          {storeSettings.upiId || 'Not Configured'}
                        </p>
                      </div>
                      <div className="space-y-3 pt-3 border-t border-[#DDE5D3]/50">
                        <Field label="Transaction ID / UTR" value={transactionId} onChange={(e: any) => setTransactionId(e.target.value)} placeholder="e.g. 123456789012" required />
                      </div>
                    </div>
                  )}
                </div>

                {/* Pay Online (Locked) */}
                <div className="flex items-center gap-3 p-3 border border-[#DDE5D3] rounded-xl bg-gray-50 opacity-60 cursor-not-allowed select-none">
                  <div className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center shrink-0 border border-[#DDE5D3]">
                    <Lock className="w-4 h-4 text-[#3E4A34]/40" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-bold text-[#3E4A34] flex items-center gap-2">
                      Pay Online <span className="text-[9px] bg-[#3E4A34] text-white px-1.5 py-0.5 rounded tracking-wider uppercase">Coming Soon</span>
                    </div>
                    <div className="text-xs text-[#3E4A34]/50">Cards, Net Banking via Razorpay</div>
                  </div>
                  <input type="radio" disabled className="w-4 h-4 cursor-not-allowed" />
                </div>
              </div>
            </div>

            {/* DESKTOP PRICE SUMMARY & PLACE ORDER */}
            <div className="hidden md:block bg-white rounded-[20px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.05)] border border-[#DDE5D3]/30">
              <div className="flex justify-between items-center mb-6">
                <div className="flex flex-col">
                  <span className="text-[10px] uppercase tracking-widest text-[#3E4A34]/60 font-semibold mb-0.5">Total Payable Amount</span>
                  <span className="text-2xl font-black text-[#3E4A34]">₹{total.toFixed(2)}</span>
                  {discount > 0 && <span className="text-[10px] text-green-600 font-bold">You saved ₹{discount.toFixed(2)}</span>}
                </div>
              </div>
              <button
                type="submit"
                disabled={isBelowMin || items.length === 0 || isProcessing}
                className="w-full py-4 bg-[#7A8F63] text-white rounded-xl text-sm font-black tracking-widest uppercase hover:bg-[#3E4A34] transition-all shadow-xl shadow-[#7A8F63]/20 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isProcessing ? <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <>Place Order <ChevronRight className="w-5 h-5" /></>}
              </button>
            </div>
          </div>

          {/* MOBILE STICKY BOTTOM BAR (Hidden on Desktop) */}
          <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#DDE5D3] p-4 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] z-[100] md:hidden" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 20px) + 16px)' }}>
            <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
              <div className="shrink-0 flex flex-col">
                <span className="text-[10px] uppercase tracking-widest text-[#3E4A34]/60 font-semibold mb-0.5">Pay Using {paymentMethod === 'razorpay' ? 'Online' : 'UPI'} <span className="text-xs">▲</span></span>
                <span className="text-lg font-black text-[#3E4A34] tracking-tight">₹{total.toFixed(2)}</span>
                {discount > 0 && <span className="text-[10px] text-green-600 font-bold line-through">₹{cartTotal.toFixed(2)}</span>}
              </div>
              <button
                form="checkout-form"
                type="submit"
                disabled={isBelowMin || items.length === 0 || isProcessing}
                className="flex-1 py-3.5 bg-[#7A8F63] text-white rounded-xl text-sm font-bold tracking-widest uppercase hover:bg-[#3E4A34] transition-all shadow-md shadow-[#7A8F63]/20 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isProcessing ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <>Place Order <ChevronRight className="w-4 h-4" /></>}
              </button>
            </div>
          </div>

          {/* Minimal Error Banner */}
          {error && (
            <div className="fixed top-24 left-1/2 -translate-x-1/2 bg-red-600 text-white px-6 py-3 rounded-full text-sm shadow-xl z-[110] flex items-center gap-2 whitespace-nowrap">
              <AlertTriangle className="w-4 h-4" /> {error}
            </div>
          )}
          {Object.keys(errors).length > 0 && !error && (
            <div className="fixed top-24 left-1/2 -translate-x-1/2 bg-red-600 text-white px-6 py-3 rounded-full text-sm shadow-xl z-[110] flex items-center gap-2 whitespace-nowrap">
              <AlertTriangle className="w-4 h-4" /> Please fill all required delivery details
            </div>
          )}
        </form>
      </div>

      <AddressMapModal
        isOpen={showAddressModal}
        onClose={() => setShowAddressModal(false)}
        initialName={`${form.firstName} ${form.lastName}`.trim()}
        initialPhone={form.phone}
        onSave={(newAddress) => {
          setForm(p => ({
            ...p,
            firstName: newAddress.name?.split(' ')[0] || p.firstName,
            lastName: newAddress.name?.split(' ').slice(1).join(' ') || p.lastName,
            phone: newAddress.phone || p.phone,
            address: newAddress.street ? `${newAddress.street}, ${newAddress.fullAddress}` : newAddress.fullAddress,
            city: newAddress.city || p.city,
            state: newAddress.state || p.state,
            zip: newAddress.zipCode || p.zip
          }));
          setShowAddressModal(false);
        }}
      />

      {qvProduct && (
        <QuickView
          product={qvProduct}
          open={!!qvProduct}
          onClose={() => setQvProduct(null)}
        />
      )}
    </div>
  );
}
