import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { ChevronRight, ArrowLeft, Lock, CreditCard, ShieldCheck } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import Navbar from '@/components/layout/Navbar';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] },
  }),
};

function formatCardNumber(value: string) {
  return value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
}

function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length >= 3) return `${digits.slice(0, 2)} / ${digits.slice(2)}`;
  return digits;
}

function getCardType(number: string): string {
  const n = number.replace(/\s/g, '');
  if (/^4/.test(n)) return 'Visa';
  if (/^5[1-5]/.test(n)) return 'Mastercard';
  if (/^3[47]/.test(n)) return 'Amex';
  return '';
}

export default function Payment() {
  const { items, cartTotal, clearCart } = useCart();
  const [, setLocation] = useLocation();

  const checkoutRaw = sessionStorage.getItem('eclat_checkout');
  const checkout = checkoutRaw ? JSON.parse(checkoutRaw) : null;
  const shippingCost = checkout?.shippingCost ?? 0;
  const orderTotal = checkout?.orderTotal ?? cartTotal;

  const [form, setForm] = useState({
    cardNumber: '',
    cardName: '',
    expiry: '',
    cvv: '',
    sameAsShipping: true,
    billingAddress: '',
    billingCity: '',
    billingZip: '',
    billingCountry: 'United States',
  });
  const [errors, setErrors] = useState<Partial<typeof form>>({});
  const [isProcessing, setIsProcessing] = useState(false);

  const cardType = getCardType(form.cardNumber);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    let value = e.target.value;
    if (key === 'cardNumber') value = formatCardNumber(value);
    if (key === 'expiry') value = formatExpiry(value);
    if (key === 'cvv') value = value.replace(/\D/g, '').slice(0, 4);
    setForm(prev => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors(prev => ({ ...prev, [key]: undefined }));
  };

  const validate = () => {
    const e: Partial<typeof form> = {};
    const raw = form.cardNumber.replace(/\s/g, '');
    if (!raw) e.cardNumber = 'Card number is required';
    else if (raw.length < 13) e.cardNumber = 'Invalid card number';
    if (!form.cardName.trim()) e.cardName = 'Cardholder name is required';
    if (!form.expiry.trim()) e.expiry = 'Expiry date is required';
    else {
      const [mm] = form.expiry.split('/').map(s => parseInt(s.trim()));
      if (!mm || mm < 1 || mm > 12) e.expiry = 'Invalid expiry date';
    }
    if (!form.cvv.trim()) e.cvv = 'CVV is required';
    else if (form.cvv.length < 3) e.cvv = 'Invalid CVV';
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setIsProcessing(true);
    // Simulate payment processing
    await new Promise(res => setTimeout(res, 2000));

    // Save order details
    const orderNumber = `ECL-${Date.now().toString(36).toUpperCase().slice(-8)}`;
    sessionStorage.setItem('eclat_order', JSON.stringify({
      orderNumber,
      items,
      checkout,
      orderTotal,
      shippingCost,
      placedAt: new Date().toISOString(),
    }));

    clearCart();
    setIsProcessing(false);
    setLocation('/order-confirmation');
  };

  return (
    <div className="min-h-screen bg-[#F7F1EE]">
      <Navbar />

      {/* Breadcrumb */}
      <div className="pt-24 pb-2 border-b border-[#E8D8D1]">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-3">
          <nav className="flex items-center gap-2 text-xs tracking-widest uppercase text-[#8E5E4F]/60">
            <Link href="/shop" className="hover:text-[#B47A67] transition-colors">Shop</Link>
            <ChevronRight className="w-3 h-3" />
            <Link href="/checkout" className="hover:text-[#B47A67] transition-colors">Checkout</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-[#B47A67]">Payment</span>
            <ChevronRight className="w-3 h-3 opacity-30" />
            <span className="opacity-30">Confirmation</span>
          </nav>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 md:px-8 py-10 md:py-16">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-10 lg:gap-16">

            {/* Left — Payment Form */}
            <div className="space-y-10">
              <motion.div variants={fadeUp} initial="hidden" animate="visible">
                <Link href="/checkout" className="inline-flex items-center gap-2 text-sm text-[#8E5E4F]/60 hover:text-[#B47A67] transition-colors mb-8">
                  <ArrowLeft className="w-4 h-4" />
                  Return to checkout
                </Link>
                <h1 className="font-serif text-3xl md:text-4xl text-[#8E5E4F] mb-1">Payment</h1>
                <p className="text-sm text-[#8E5E4F]/60 tracking-wide">All transactions are secure and encrypted.</p>
              </motion.div>

              {/* Shipping summary pill */}
              {checkout && (
                <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={0.5} className="bg-[#FBF6F3] border border-[#E8D8D1] rounded-sm px-5 py-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs tracking-widest uppercase text-[#8E5E4F]/50 mb-1">Shipping to</p>
                    <p className="text-sm text-[#8E5E4F] truncate">
                      {checkout.firstName} {checkout.lastName} · {checkout.address}, {checkout.city}
                    </p>
                  </div>
                  <Link href="/checkout" className="text-xs tracking-widest uppercase text-[#B47A67] hover:opacity-80 whitespace-nowrap flex-shrink-0">
                    Edit
                  </Link>
                </motion.div>
              )}

              {/* Card Details */}
              <motion.section variants={fadeUp} initial="hidden" animate="visible" custom={1}>
                <SectionHeading number="01" title="Card Details" />

                {/* Card Visual */}
                <div className="mt-6 mb-6">
                  <div className="relative h-44 rounded-xl bg-gradient-to-br from-[#C8927D] via-[#B47A67] to-[#8E5E4F] p-6 shadow-lg overflow-hidden select-none">
                    <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-white/5 -translate-y-12 translate-x-12" />
                    <div className="absolute bottom-0 left-0 w-32 h-32 rounded-full bg-white/5 translate-y-10 -translate-x-8" />
                    <div className="relative z-10 h-full flex flex-col justify-between">
                      <div className="flex justify-between items-start">
                        <span className="font-serif text-white/80 text-lg tracking-widest uppercase">TSDD Eclat</span>
                        <span className="text-white/70 text-sm font-medium tracking-wide">{cardType || 'CARD'}</span>
                      </div>
                      <div>
                        <p className="text-white/60 text-xs tracking-widest mb-1 uppercase">Card Number</p>
                        <p className="text-white font-mono text-lg tracking-widest">
                          {form.cardNumber || '•••• •••• •••• ••••'}
                        </p>
                      </div>
                      <div className="flex justify-between items-end">
                        <div>
                          <p className="text-white/50 text-[10px] tracking-widest uppercase mb-0.5">Cardholder</p>
                          <p className="text-white text-sm tracking-wide">
                            {form.cardName.toUpperCase() || 'YOUR NAME'}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-white/50 text-[10px] tracking-widest uppercase mb-0.5">Expires</p>
                          <p className="text-white text-sm">{form.expiry || 'MM / YY'}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs tracking-widest uppercase text-[#8E5E4F]/70 mb-2">
                      Card Number <span className="text-[#B47A67]">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={form.cardNumber}
                        onChange={set('cardNumber')}
                        placeholder="1234 5678 9012 3456"
                        autoComplete="cc-number"
                        inputMode="numeric"
                        data-testid="input-card-number"
                        className={`w-full bg-white/60 border rounded-sm px-4 py-3 pr-12 text-sm text-[#8E5E4F] placeholder:text-[#8E5E4F]/30 focus:outline-none transition-colors font-mono tracking-widest ${
                          errors.cardNumber ? 'border-red-400' : 'border-[#E8D8D1] focus:border-[#B47A67]'
                        }`}
                      />
                      <CreditCard className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8E5E4F]/30" />
                    </div>
                    {errors.cardNumber && <p className="mt-1 text-xs text-red-500">{errors.cardNumber}</p>}
                  </div>

                  <div>
                    <label className="block text-xs tracking-widest uppercase text-[#8E5E4F]/70 mb-2">
                      Cardholder Name <span className="text-[#B47A67]">*</span>
                    </label>
                    <input
                      type="text"
                      value={form.cardName}
                      onChange={set('cardName')}
                      placeholder="As it appears on your card"
                      autoComplete="cc-name"
                      data-testid="input-card-name"
                      className={`w-full bg-white/60 border rounded-sm px-4 py-3 text-sm text-[#8E5E4F] placeholder:text-[#8E5E4F]/30 focus:outline-none transition-colors ${
                        errors.cardName ? 'border-red-400' : 'border-[#E8D8D1] focus:border-[#B47A67]'
                      }`}
                    />
                    {errors.cardName && <p className="mt-1 text-xs text-red-500">{errors.cardName}</p>}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs tracking-widest uppercase text-[#8E5E4F]/70 mb-2">
                        Expiry Date <span className="text-[#B47A67]">*</span>
                      </label>
                      <input
                        type="text"
                        value={form.expiry}
                        onChange={set('expiry')}
                        placeholder="MM / YY"
                        autoComplete="cc-exp"
                        inputMode="numeric"
                        data-testid="input-expiry"
                        className={`w-full bg-white/60 border rounded-sm px-4 py-3 text-sm text-[#8E5E4F] placeholder:text-[#8E5E4F]/30 focus:outline-none transition-colors ${
                          errors.expiry ? 'border-red-400' : 'border-[#E8D8D1] focus:border-[#B47A67]'
                        }`}
                      />
                      {errors.expiry && <p className="mt-1 text-xs text-red-500">{errors.expiry}</p>}
                    </div>
                    <div>
                      <label className="block text-xs tracking-widest uppercase text-[#8E5E4F]/70 mb-2">
                        CVV <span className="text-[#B47A67]">*</span>
                      </label>
                      <input
                        type="text"
                        value={form.cvv}
                        onChange={set('cvv')}
                        placeholder="•••"
                        autoComplete="cc-csc"
                        inputMode="numeric"
                        data-testid="input-cvv"
                        className={`w-full bg-white/60 border rounded-sm px-4 py-3 text-sm text-[#8E5E4F] placeholder:text-[#8E5E4F]/30 focus:outline-none transition-colors ${
                          errors.cvv ? 'border-red-400' : 'border-[#E8D8D1] focus:border-[#B47A67]'
                        }`}
                      />
                      {errors.cvv && <p className="mt-1 text-xs text-red-500">{errors.cvv}</p>}
                    </div>
                  </div>
                </div>
              </motion.section>

              {/* Billing Address */}
              <motion.section variants={fadeUp} initial="hidden" animate="visible" custom={2}>
                <SectionHeading number="02" title="Billing Address" />
                <div className="mt-6 space-y-4">
                  <label className={`flex items-center gap-3 p-4 rounded-sm border cursor-pointer transition-all ${form.sameAsShipping ? 'border-[#B47A67] bg-[#B47A67]/5' : 'border-[#E8D8D1] bg-white/40'}`}>
                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${form.sameAsShipping ? 'border-[#B47A67]' : 'border-[#E8D8D1]'}`}>
                      {form.sameAsShipping && <div className="w-2 h-2 rounded-full bg-[#B47A67]" />}
                    </div>
                    <span className="text-sm text-[#8E5E4F]">Same as shipping address</span>
                    <input type="radio" className="sr-only" checked={form.sameAsShipping} onChange={() => setForm(p => ({ ...p, sameAsShipping: true }))} />
                  </label>

                  <label className={`flex items-center gap-3 p-4 rounded-sm border cursor-pointer transition-all ${!form.sameAsShipping ? 'border-[#B47A67] bg-[#B47A67]/5' : 'border-[#E8D8D1] bg-white/40'}`}>
                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${!form.sameAsShipping ? 'border-[#B47A67]' : 'border-[#E8D8D1]'}`}>
                      {!form.sameAsShipping && <div className="w-2 h-2 rounded-full bg-[#B47A67]" />}
                    </div>
                    <span className="text-sm text-[#8E5E4F]">Use a different billing address</span>
                    <input type="radio" className="sr-only" checked={!form.sameAsShipping} onChange={() => setForm(p => ({ ...p, sameAsShipping: false }))} />
                  </label>

                  {!form.sameAsShipping && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-4 overflow-hidden">
                      <BillingField label="Address" value={form.billingAddress} onChange={set('billingAddress')} placeholder="123 Billing Street" testId="input-billing-address" />
                      <div className="grid grid-cols-2 gap-4">
                        <BillingField label="City" value={form.billingCity} onChange={set('billingCity')} placeholder="New York" testId="input-billing-city" />
                        <BillingField label="ZIP Code" value={form.billingZip} onChange={set('billingZip')} placeholder="10001" testId="input-billing-zip" />
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.section>

              {/* Submit */}
              <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={3} className="pb-8">
                <button
                  type="submit"
                  disabled={isProcessing}
                  data-testid="button-place-order"
                  className="w-full py-4 bg-[#B47A67] text-white text-sm tracking-widest uppercase hover:bg-[#A86F5C] transition-colors duration-300 flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isProcessing ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                        className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                      />
                      Processing Payment…
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      Place Order · ${orderTotal.toFixed(2)}
                    </>
                  )}
                </button>

                <div className="flex items-center justify-center gap-2 mt-4">
                  <ShieldCheck className="w-4 h-4 text-[#8E5E4F]/40" />
                  <span className="text-xs text-[#8E5E4F]/50 tracking-wide">256-bit SSL · PCI-DSS Compliant · Secured Payment</span>
                </div>

                {/* Payment logos */}
                <div className="flex items-center justify-center gap-3 mt-5">
                  {['VISA', 'MC', 'AMEX', 'APPLE PAY'].map(brand => (
                    <div key={brand} className="px-2 py-1 border border-[#E8D8D1] rounded text-[9px] tracking-widest text-[#8E5E4F]/50 font-medium">
                      {brand}
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Right — Order Summary */}
            <PaymentSummary items={items} cartTotal={cartTotal} shippingCost={shippingCost} orderTotal={orderTotal} checkout={checkout} />
          </div>
        </form>
      </div>
    </div>
  );
}

function SectionHeading({ number, title }: { number: string; title: string }) {
  return (
    <div className="flex items-center gap-4">
      <span className="font-serif text-4xl text-[#E4C7BC] leading-none">{number}</span>
      <div>
        <h2 className="font-serif text-xl text-[#8E5E4F]">{title}</h2>
        <div className="w-8 h-px bg-[#C8927D] mt-1" />
      </div>
    </div>
  );
}

function BillingField({ label, value, onChange, placeholder, testId }: { label: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; placeholder: string; testId: string }) {
  return (
    <div>
      <label className="block text-xs tracking-widest uppercase text-[#8E5E4F]/70 mb-2">{label}</label>
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        data-testid={testId}
        className="w-full bg-white/60 border border-[#E8D8D1] rounded-sm px-4 py-3 text-sm text-[#8E5E4F] placeholder:text-[#8E5E4F]/30 focus:outline-none focus:border-[#B47A67] transition-colors"
      />
    </div>
  );
}

function PaymentSummary({ items, cartTotal, shippingCost, orderTotal, checkout }: {
  items: { productId: string; name: string; price: number; image: string; color: string; size: string; quantity: number }[];
  cartTotal: number;
  shippingCost: number;
  orderTotal: number;
  checkout: null | Record<string, unknown>;
}) {
  const shippingLabel = checkout?.shippingMethod === 'express' ? 'Express Shipping' : checkout?.shippingMethod === 'overnight' ? 'Overnight' : 'Standard Shipping';

  return (
    <motion.aside variants={fadeUp} initial="hidden" animate="visible" custom={1} className="lg:sticky lg:top-28 h-fit">
      <div className="bg-[#FBF6F3] border border-[#E8D8D1] rounded-sm p-6 md:p-8">
        <h3 className="font-serif text-xl text-[#8E5E4F] mb-6 pb-4 border-b border-[#E8D8D1]">Order Summary</h3>

        <div className="space-y-5 mb-6">
          {items.map(item => (
            <div key={`${item.productId}-${item.color}-${item.size}`} className="flex gap-4">
              <div className="relative w-16 h-20 flex-shrink-0 rounded-sm overflow-hidden bg-[#F7F1EE]">
                <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-[#8E5E4F] text-white text-[10px] rounded-full flex items-center justify-center font-medium">
                  {item.quantity}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[#8E5E4F] truncate">{item.name}</p>
                <p className="text-xs text-[#8E5E4F]/55 mt-1">{item.color} · {item.size}</p>
                <p className="text-sm text-[#8E5E4F] mt-2 font-medium">${(item.price * item.quantity).toFixed(2)}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-[#E8D8D1] pt-5 space-y-3">
          <div className="flex justify-between">
            <span className="text-sm text-[#8E5E4F]/60">Subtotal</span>
            <span className="text-sm text-[#8E5E4F]">${cartTotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-[#8E5E4F]/60">{shippingLabel}</span>
            <span className="text-sm text-[#8E5E4F]">{shippingCost === 0 ? 'Free' : `$${shippingCost}`}</span>
          </div>
        </div>

        <div className="border-t border-[#E8D8D1] mt-5 pt-5 flex justify-between items-center">
          <span className="font-serif text-lg text-[#8E5E4F]">Total</span>
          <span className="font-serif text-2xl text-[#8E5E4F]">${orderTotal.toFixed(2)}</span>
        </div>
      </div>
    </motion.aside>
  );
}
