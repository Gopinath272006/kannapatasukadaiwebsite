import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { ChevronRight, ArrowLeft, ShieldCheck, Lock } from 'lucide-react';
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

interface FormData {
  email: string;
  firstName: string;
  lastName: string;
  address: string;
  apartment: string;
  city: string;
  country: string;
  state: string;
  zip: string;
  phone: string;
  saveInfo: boolean;
  shippingMethod: 'standard' | 'express' | 'overnight';
}

const SHIPPING_OPTIONS = [
  { id: 'standard', label: 'Standard Shipping', days: '5–7 business days', price: 0 },
  { id: 'express', label: 'Express Shipping', days: '2–3 business days', price: 18 },
  { id: 'overnight', label: 'Overnight Delivery', days: 'Next business day', price: 38 },
] as const;

export default function Checkout() {
  const { items, cartTotal } = useCart();
  const [, setLocation] = useLocation();

  const [form, setForm] = useState<FormData>({
    email: '',
    firstName: '',
    lastName: '',
    address: '',
    apartment: '',
    city: '',
    country: 'United States',
    state: '',
    zip: '',
    phone: '',
    saveInfo: false,
    shippingMethod: 'standard',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});

  const shippingCost = SHIPPING_OPTIONS.find(o => o.id === form.shippingMethod)?.price ?? 0;
  const orderTotal = cartTotal + shippingCost;

  const validate = () => {
    const e: Partial<Record<keyof FormData, string>> = {};
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email address';
    if (!form.firstName.trim()) e.firstName = 'First name is required';
    if (!form.lastName.trim()) e.lastName = 'Last name is required';
    if (!form.address.trim()) e.address = 'Address is required';
    if (!form.city.trim()) e.city = 'City is required';
    if (!form.state.trim()) e.state = 'State is required';
    if (!form.zip.trim()) e.zip = 'ZIP code is required';
    return e;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    // Save checkout info to sessionStorage for payment page
    sessionStorage.setItem('eclat_checkout', JSON.stringify({ ...form, shippingCost, orderTotal }));
    setLocation('/payment');
  };

  const set = (key: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm(prev => ({ ...prev, [key]: (e.target as HTMLInputElement).type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value }));
    if (errors[key]) setErrors(prev => ({ ...prev, [key]: undefined }));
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
            <span className="text-[#B47A67]">Checkout</span>
            <ChevronRight className="w-3 h-3 opacity-30" />
            <span className="opacity-30">Payment</span>
            <ChevronRight className="w-3 h-3 opacity-30" />
            <span className="opacity-30">Confirmation</span>
          </nav>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 md:px-8 py-10 md:py-16">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-10 lg:gap-16">

            {/* Left — Form */}
            <div className="space-y-10">
              <motion.div variants={fadeUp} initial="hidden" animate="visible">
                <Link href="/shop" className="inline-flex items-center gap-2 text-sm text-[#8E5E4F]/60 hover:text-[#B47A67] transition-colors mb-8">
                  <ArrowLeft className="w-4 h-4" />
                  Return to shop
                </Link>
                <h1 className="font-serif text-3xl md:text-4xl text-[#8E5E4F] mb-1">Checkout</h1>
                <p className="text-sm text-[#8E5E4F]/60 tracking-wide">Complete your order details below.</p>
              </motion.div>

              {/* Contact */}
              <motion.section variants={fadeUp} initial="hidden" animate="visible" custom={1}>
                <SectionHeading number="01" title="Contact Information" />
                <div className="mt-6 space-y-4">
                  <Field
                    label="Email Address"
                    type="email"
                    value={form.email}
                    onChange={set('email')}
                    placeholder="you@example.com"
                    error={errors.email}
                    required
                    autoComplete="email"
                    data-testid="input-email"
                  />
                  <Field
                    label="Phone Number"
                    type="tel"
                    value={form.phone}
                    onChange={set('phone')}
                    placeholder="+1 (555) 000-0000"
                    autoComplete="tel"
                    data-testid="input-phone"
                  />
                </div>
              </motion.section>

              {/* Shipping Address */}
              <motion.section variants={fadeUp} initial="hidden" animate="visible" custom={2}>
                <SectionHeading number="02" title="Shipping Address" />
                <div className="mt-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <Field
                      label="First Name"
                      value={form.firstName}
                      onChange={set('firstName')}
                      placeholder="Isabelle"
                      error={errors.firstName}
                      required
                      autoComplete="given-name"
                      data-testid="input-first-name"
                    />
                    <Field
                      label="Last Name"
                      value={form.lastName}
                      onChange={set('lastName')}
                      placeholder="Laurent"
                      error={errors.lastName}
                      required
                      autoComplete="family-name"
                      data-testid="input-last-name"
                    />
                  </div>
                  <Field
                    label="Address"
                    value={form.address}
                    onChange={set('address')}
                    placeholder="123 Rue de la Paix"
                    error={errors.address}
                    required
                    autoComplete="street-address"
                    data-testid="input-address"
                  />
                  <Field
                    label="Apartment, suite, etc. (optional)"
                    value={form.apartment}
                    onChange={set('apartment')}
                    placeholder="Apt 4B"
                    autoComplete="address-line2"
                    data-testid="input-apartment"
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <Field
                      label="City"
                      value={form.city}
                      onChange={set('city')}
                      placeholder="Paris"
                      error={errors.city}
                      required
                      autoComplete="address-level2"
                      data-testid="input-city"
                    />
                    <Field
                      label="ZIP / Postal Code"
                      value={form.zip}
                      onChange={set('zip')}
                      placeholder="75001"
                      error={errors.zip}
                      required
                      autoComplete="postal-code"
                      data-testid="input-zip"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs tracking-widest uppercase text-[#8E5E4F]/70 mb-2">Country</label>
                      <select
                        value={form.country}
                        onChange={set('country')}
                        className="w-full bg-white/60 border border-[#E8D8D1] rounded-sm px-4 py-3 text-sm text-[#8E5E4F] focus:outline-none focus:border-[#B47A67] transition-colors appearance-none"
                        data-testid="select-country"
                      >
                        <option>United States</option>
                        <option>United Kingdom</option>
                        <option>France</option>
                        <option>Germany</option>
                        <option>Italy</option>
                        <option>Australia</option>
                        <option>Canada</option>
                      </select>
                    </div>
                    <Field
                      label="State / Region"
                      value={form.state}
                      onChange={set('state')}
                      placeholder="New York"
                      error={errors.state}
                      required
                      autoComplete="address-level1"
                      data-testid="input-state"
                    />
                  </div>
                  <label className="flex items-center gap-3 cursor-pointer mt-2">
                    <div
                      onClick={() => setForm(p => ({ ...p, saveInfo: !p.saveInfo }))}
                      className={`w-5 h-5 rounded-sm border flex items-center justify-center transition-colors cursor-pointer ${form.saveInfo ? 'bg-[#B47A67] border-[#B47A67]' : 'bg-white border-[#E8D8D1]'}`}
                    >
                      {form.saveInfo && <span className="text-white text-xs">✓</span>}
                    </div>
                    <span className="text-sm text-[#8E5E4F]/70">Save this information for next time</span>
                  </label>
                </div>
              </motion.section>

              {/* Shipping Method */}
              <motion.section variants={fadeUp} initial="hidden" animate="visible" custom={3}>
                <SectionHeading number="03" title="Shipping Method" />
                <div className="mt-6 space-y-3">
                  {SHIPPING_OPTIONS.map((opt) => (
                    <label
                      key={opt.id}
                      className={`flex items-center justify-between p-4 rounded-sm border cursor-pointer transition-all ${
                        form.shippingMethod === opt.id
                          ? 'border-[#B47A67] bg-[#B47A67]/5'
                          : 'border-[#E8D8D1] bg-white/40 hover:border-[#C8927D]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${form.shippingMethod === opt.id ? 'border-[#B47A67]' : 'border-[#E8D8D1]'}`}>
                          {form.shippingMethod === opt.id && <div className="w-2 h-2 rounded-full bg-[#B47A67]" />}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-[#8E5E4F]">{opt.label}</p>
                          <p className="text-xs text-[#8E5E4F]/60 mt-0.5">{opt.days}</p>
                        </div>
                      </div>
                      <span className="text-sm font-medium text-[#8E5E4F]">
                        {opt.price === 0 ? 'Free' : `$${opt.price}`}
                      </span>
                      <input
                        type="radio"
                        className="sr-only"
                        value={opt.id}
                        checked={form.shippingMethod === opt.id}
                        onChange={() => setForm(p => ({ ...p, shippingMethod: opt.id }))}
                      />
                    </label>
                  ))}
                </div>
              </motion.section>

              {/* Continue */}
              <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={4} className="pb-8">
                <button
                  type="submit"
                  data-testid="button-continue-to-payment"
                  className="w-full py-4 bg-[#B47A67] text-white text-sm tracking-widest uppercase hover:bg-[#A86F5C] transition-colors duration-300 flex items-center justify-center gap-3"
                >
                  <Lock className="w-4 h-4" />
                  Continue to Payment
                </button>
                <div className="flex items-center justify-center gap-2 mt-4">
                  <ShieldCheck className="w-4 h-4 text-[#8E5E4F]/40" />
                  <span className="text-xs text-[#8E5E4F]/50 tracking-wide">Secured with 256-bit SSL encryption</span>
                </div>
              </motion.div>
            </div>

            {/* Right — Order Summary */}
            <OrderSummary items={items} cartTotal={cartTotal} shippingCost={shippingCost} orderTotal={orderTotal} />
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Shared sub-components ─────────────────────────────────────── */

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

interface FieldProps {
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  type?: string;
  error?: string;
  required?: boolean;
  autoComplete?: string;
  'data-testid'?: string;
}

function Field({ label, value, onChange, placeholder, type = 'text', error, required, autoComplete, 'data-testid': testId }: FieldProps) {
  return (
    <div>
      <label className="block text-xs tracking-widest uppercase text-[#8E5E4F]/70 mb-2">
        {label}{required && <span className="text-[#B47A67] ml-1">*</span>}
      </label>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        data-testid={testId}
        className={`w-full bg-white/60 border rounded-sm px-4 py-3 text-sm text-[#8E5E4F] placeholder:text-[#8E5E4F]/30 focus:outline-none transition-colors ${
          error ? 'border-red-400 focus:border-red-400' : 'border-[#E8D8D1] focus:border-[#B47A67]'
        }`}
      />
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}

function OrderSummary({
  items,
  cartTotal,
  shippingCost,
  orderTotal,
}: {
  items: { productId: string; name: string; price: number; image: string; color: string; size: string; quantity: number }[];
  cartTotal: number;
  shippingCost: number;
  orderTotal: number;
}) {
  return (
    <motion.aside
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      custom={1}
      className="lg:sticky lg:top-28 h-fit"
    >
      <div className="bg-[#FBF6F3] border border-[#E8D8D1] rounded-sm p-6 md:p-8">
        <h3 className="font-serif text-xl text-[#8E5E4F] mb-6 pb-4 border-b border-[#E8D8D1]">Order Summary</h3>

        {/* Items */}
        <div className="space-y-5 mb-6">
          {items.length === 0 ? (
            <p className="text-sm text-[#8E5E4F]/50 text-center py-4">Your cart is empty.</p>
          ) : (
            items.map(item => (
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
            ))
          )}
        </div>

        {/* Divider */}
        <div className="border-t border-[#E8D8D1] pt-5 space-y-3">
          <Row label="Subtotal" value={`$${cartTotal.toFixed(2)}`} />
          <Row label="Shipping" value={shippingCost === 0 ? 'Free' : `$${shippingCost.toFixed(2)}`} />
          <Row label="Taxes" value="Calculated at payment" small />
        </div>

        {/* Total */}
        <div className="border-t border-[#E8D8D1] mt-5 pt-5 flex justify-between items-center">
          <span className="font-serif text-lg text-[#8E5E4F]">Total</span>
          <span className="font-serif text-2xl text-[#8E5E4F]">${orderTotal.toFixed(2)}</span>
        </div>

        {/* Trust badges */}
        <div className="mt-6 pt-6 border-t border-[#E8D8D1] flex items-center justify-center gap-6">
          <TrustBadge label="Free Returns" />
          <TrustBadge label="Secure Checkout" />
          <TrustBadge label="Premium Quality" />
        </div>
      </div>
    </motion.aside>
  );
}

function Row({ label, value, small }: { label: string; value: string; small?: boolean }) {
  return (
    <div className="flex justify-between items-center">
      <span className={`${small ? 'text-xs' : 'text-sm'} text-[#8E5E4F]/60`}>{label}</span>
      <span className={`${small ? 'text-xs' : 'text-sm'} text-[#8E5E4F]`}>{value}</span>
    </div>
  );
}

function TrustBadge({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="w-7 h-7 rounded-full border border-[#E4C7BC] flex items-center justify-center">
        <ShieldCheck className="w-3.5 h-3.5 text-[#C8927D]" />
      </div>
      <span className="text-[9px] tracking-wider uppercase text-[#8E5E4F]/50 text-center leading-tight">{label}</span>
    </div>
  );
}
