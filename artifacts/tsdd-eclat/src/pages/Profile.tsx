import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { Link, useLocation, useSearch } from 'wouter';
import {
  LogOut, Package, ChevronRight, User as UserIcon,
  Mail, Lock, Eye, EyeOff, Sparkles, Heart,
  Settings as SettingsIcon, MessageSquare, ShoppingBag, MapPin, Send, Paperclip,
  Wallet, Ticket, Crown, Bell, Building, Briefcase, Plus, MoreHorizontal, Share2, Home,
  ArrowLeft, Edit2, X, ChevronDown, Search as SearchIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWishlist } from '@/context/WishlistContext';
import useFirebaseProducts from '@/hooks/useFirebaseProducts';
import ProductCard from '@/components/product/ProductCard';
import { subscribeToUserOrders } from '@/lib/orders';
import { printInvoice } from '@/lib/invoice';
import { Order } from '@/lib/types';
import TrackingAnimation from '@/components/order/TrackingAnimation';
import { getUserProfile, updateUserProfile, saveUserAddress, UserProfile, UserAddress } from '@/lib/user';
import MapPicker from '@/components/profile/MapPicker';
import AddressMapModal from '@/components/profile/AddressMapModal';
import { ProfileDashboardSkeleton, LoginPageSkeleton } from '@/components/ui/SkeletonLoaders';

const FloatingInput = ({ label, value, onChange, actionText, isClearable, type = "text", disabled = false, options = [], ...props }: any) => (
  <div className="relative mt-4">
    <div className="absolute -top-2 left-3 bg-white px-1 z-10">
      <span className="text-[10px] text-[#3E4A34]/40 tracking-wide font-medium">{label}</span>
    </div>
    <div className="flex items-center border border-[#DDE5D3] rounded-xl overflow-hidden focus-within:border-[#7A8F63] transition-colors bg-white h-[52px]">
      {options.length > 0 ? (
        <select value={value} onChange={onChange} className="flex-1 w-full px-4 h-full text-sm font-medium text-[#3E4A34] outline-none bg-transparent appearance-none">
          {options.map((opt: string) => <option key={opt} value={opt}>{opt}</option>)}
        </select>
      ) : (
        <input
          type={type}
          value={value}
          onChange={onChange}
          disabled={disabled}
          className="flex-1 w-full px-4 h-full text-sm font-medium text-[#3E4A34] outline-none bg-transparent disabled:opacity-50"
          {...props}
        />
      )}

      {options.length > 0 && (
        <div className="px-4 pointer-events-none text-[#3E4A34]/50"><ChevronDown className="w-4 h-4" /></div>
      )}

      {actionText && (
        <button type="button" className="px-4 text-xs font-bold tracking-widest text-[#7A8F63] uppercase hover:opacity-70 h-full flex items-center">
          {actionText}
        </button>
      )}
      {isClearable && value && (
        <button type="button" onClick={() => onChange({ target: { value: '' } })} className="px-4 text-[#3E4A34]/40 hover:text-[#3E4A34] h-full flex items-center">
          <div className="bg-[#3E4A34]/10 rounded-full p-0.5"><X className="w-3 h-3" /></div>
        </button>
      )}
    </div>
  </div>
);

export default function Profile() {
  const { user, signInWithGoogle, signInWithEmail, signUpWithEmail, logout, loading, error, clearError } = useAuth();
  const { items: wishlistIds } = useWishlist();
  const { products } = useFirebaseProducts();
  const [, setLocation] = useLocation();
  const searchParams = useSearch();

  // Auth Form State
  const [authStep, setAuthStep] = useState<'email' | 'password'>('email');
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Dashboard State
  const [activeTab, setActiveTab] = useState<'overview' | 'orders' | 'wishlist' | 'ai' | 'settings' | 'adrockets'>('overview');
  const [userOrders, setUserOrders] = useState<Order[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [showAddressModal, setShowAddressModal] = useState(false);

  useEffect(() => {
    if (!user?.uid) return;
    getUserProfile(user.uid, user.email || '', user.displayName || '').then(setUserProfile).catch(console.error);
    return subscribeToUserOrders(user.uid, setUserOrders);
  }, [user?.uid]);

  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    const tab = params.get('tab');
    if (tab && ['overview', 'orders', 'wishlist', 'ai', 'settings', 'adrockets'].includes(tab)) {
      setActiveTab(tab as any);
    }
  }, [searchParams]);

  // AI Chat State
  const [isChatting, setIsChatting] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant', content: string }[]>([
    { role: 'assistant', content: "Hello! I'm your Kannan Pattasu Kadai AI Assistant. How can I help you elevate your style today?" }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isAiTyping, setIsAiTyping] = useState(false);

  const handleSendChatMessage = (e?: React.FormEvent, content?: string) => {
    if (e) e.preventDefault();
    const text = content || chatInput;
    if (!text.trim()) return;

    setMessages(prev => [...prev, { role: 'user', content: text }]);
    setChatInput('');
    setIsAiTyping(true);

    // Simulated AI response
    setTimeout(() => {
      const responses = [
        "That's a great choice! Based on our current collection, I'd recommend looking at our new silk sparkles.",
        "For a gift, our 'Timeless' collection is always a favorite. Would you like to see our most popular items?",
        "I'd be happy to help with that. Are you looking for something casual or more formal for an evening event?",
        "Our latest brand arrivals from Paris have just landed. They match your preference for minimalist luxury perfectly."
      ];
      const randomResponse = responses[Math.floor(Math.random() * responses.length)];
      setMessages(prev => [...prev, { role: 'assistant', content: randomResponse }]);
      setIsAiTyping(false);
    }, 1500);
  };

  useEffect(() => {
    clearError();
    setFormError('');
  }, [isSignUp, clearError]);

  const handleLogout = async () => {
    await logout();
    setLocation('/');
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (authStep === 'email') {
      if (!formData.email) {
        setFormError('Please enter a valid email address');
        return;
      }
      // Simple logic: we move to password step. We ask the user to toggle "sign up" if they don't have an account
      setAuthStep('password');
      return;
    }

    if (isSignUp && formData.password !== formData.confirmPassword) {
      setFormError('Passwords do not match');
      return;
    }

    setIsSubmitting(true);
    try {
      if (isSignUp) {
        await signUpWithEmail(formData.name, formData.email, formData.password);
      } else {
        await signInWithEmail(formData.email, formData.password);
      }
    } catch (err: any) {
      // Error is handled by AuthContext, but we can catch it here if we want to stop loading
    } finally {
      setIsSubmitting(false);
    }
  };

  // Show skeleton if:
  // 1. Auth is still determining the user state (loading is true)
  // 2. User is logged in but profile data hasn't finished loading yet
  if (loading || (user && !userProfile)) {
    return <ProfileDashboardSkeleton />;
  }

  // LOGGED OUT: show login page if auth is done and no user found
  if (!user) {
    const AuthForm = (
      <div className="flex flex-col h-full">
        <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-6 md:hidden" />

        <h2 className="text-center text-lg font-semibold text-[#3E4A34] mb-6">
          {authStep === 'email' ? 'Log in or sign up' : (isSignUp ? 'Create Account' : 'Enter Password')}
        </h2>

        {(error || formError) && (
          <div className="mb-4 p-3 bg-red-50 text-red-600 text-xs rounded-xl text-center font-medium border border-red-100">
            {formError || error}
          </div>
        )}

        <form onSubmit={handleAuthSubmit} className="space-y-4 flex flex-col items-center w-full">
          {authStep === 'email' ? (
            <div className="w-full relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-2 border-r border-gray-300 pr-3">
                <Mail className="w-5 h-5 text-[#3E4A34]/50" />
              </div>
              <input
                type="email" required
                placeholder="Enter Email Address"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full pl-[60px] pr-4 py-3.5 bg-white border border-[#DDE5D3] rounded-xl text-lg text-[#3E4A34] placeholder-[#3E4A34]/40 outline-none focus:border-[#7A8F63] focus:ring-1 focus:ring-[#7A8F63] transition-all"
              />
            </div>
          ) : (
            <div className="w-full space-y-3">
              <div className="text-sm text-center text-[#3E4A34] mb-2 font-medium">
                {formData.email} <button type="button" onClick={() => setAuthStep('email')} className="text-[#7A8F63] underline ml-2 text-xs">Edit</button>
              </div>
              {isSignUp && (
                <input type="text" required placeholder="Full Name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3.5 bg-white border border-[#DDE5D3] rounded-xl text-md text-[#3E4A34] placeholder-[#3E4A34]/40 outline-none focus:border-[#7A8F63] transition-all"
                />
              )}
              <div className="relative">
                <input type={showPassword ? "text" : "password"} required placeholder="Password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full pl-4 pr-11 py-3.5 bg-white border border-[#DDE5D3] rounded-xl text-md text-[#3E4A34] placeholder-[#3E4A34]/40 outline-none focus:border-[#7A8F63] transition-all"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#3E4A34]/40 hover:text-[#7A8F63] transition-colors">
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {isSignUp && (
                <div className="relative">
                  <input type={showPassword ? "text" : "password"} required placeholder="Confirm Password"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    className="w-full pl-4 pr-11 py-3.5 bg-white border border-[#DDE5D3] rounded-xl text-md text-[#3E4A34] placeholder-[#3E4A34]/40 outline-none focus:border-[#7A8F63] transition-all"
                  />
                </div>
              )}
              <div className="flex justify-center mt-2">
                <button type="button" onClick={() => setIsSignUp(!isSignUp)}
                  className="text-xs text-[#3E4A34] underline hover:text-[#7A8F63]">
                  {isSignUp ? 'Already have an account? Log in' : "Don't have an account? Sign up"}
                </button>
              </div>
            </div>
          )}

          {authStep === 'email' && (
            <div className="flex items-start gap-2 w-full mt-2">
              <input type="checkbox" id="remember" className="mt-1 w-4 h-4 rounded text-[#7A8F63] border-gray-300 focus:ring-[#7A8F63]" defaultChecked />
              <label htmlFor="remember" className="text-sm text-[#3E4A34]/80">Remember my login for faster sign-in</label>
            </div>
          )}

          <button type="submit" disabled={isSubmitting || !formData.email}
            className="w-full py-3.5 mt-2 bg-[#7A8F63] text-white rounded-xl text-lg font-bold tracking-wide hover:bg-[#3E4A34] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md">
            {isSubmitting ? <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto" /> : 'Continue'}
          </button>
        </form>

        {authStep === 'email' && (
          <>
            <div className="flex items-center gap-4 my-6 opacity-60">
              <div className="flex-1 h-[1px] bg-gray-300" />
              <span className="text-sm text-[#3E4A34] font-medium">or</span>
              <div className="flex-1 h-[1px] bg-gray-300" />
            </div>
            <div className="flex justify-center gap-4 mb-6">
              <button onClick={signInWithGoogle}
                className="flex items-center gap-3 px-5 py-3 rounded-xl border border-gray-200 shadow-sm hover:bg-gray-50 hover:shadow-md transition-all group">
                <svg className="w-5 h-5 group-hover:scale-110 transition-transform" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                <span className="text-sm font-semibold text-[#3E4A34]">Sign in with Google</span>
              </button>
            </div>
          </>
        )}

        <div className="mt-auto pt-4 text-center">
          <p className="text-[11px] text-[#3E4A34]/70 leading-relaxed">
            By continuing, you agree to our<br />
            <Link href="/terms" className="border-b border-[#3E4A34]/40 hover:text-[#3E4A34] transition-colors pb-0.5 mx-1">Terms of Service</Link>
            <Link href="/privacy" className="border-b border-[#3E4A34]/40 hover:text-[#3E4A34] transition-colors pb-0.5 mx-1">Privacy Policy</Link>
          </p>
        </div>
      </div>
    );

    return (
      <>
        {/* ─── MOBILE LAYOUT (unchanged) ─── */}
        <div className="md:hidden min-h-screen bg-[#111111] flex flex-col">
          <div className="flex-1 flex flex-col">
            <div className="pt-10 pb-6 px-6 relative z-10 flex flex-col items-center">
              <h1 className="text-white text-3xl font-black text-center leading-tight tracking-tight mt-4 drop-shadow-md">
                INDIA'S #1 LUXURY <br /> FASHION APP
              </h1>
              <div className="mt-3 bg-[#7A8F63] px-4 py-1.5 transform -skew-x-6 shadow-lg">
                <span className="text-white font-serif text-xl italic font-bold tracking-widest block transform skew-x-6">Kannan Pattasu Kadai</span>
              </div>
            </div>
            <div className="relative w-full flex-1 min-h-[300px] bg-gradient-to-b from-[#111111] to-[#DDE5D3] -mt-10">
              <img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=1200&auto=format&fit=crop"
                alt="Premium Fireworks" className="absolute inset-0 w-full h-full object-cover object-top mix-blend-overlay opacity-90" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-transparent to-[#111111]/80 pointer-events-none" />
            </div>
            <div className="bg-white rounded-t-[24px] px-6 pt-6 pb-8 z-20 w-full -mt-6 flex flex-col">
              {AuthForm}
            </div>
          </div>
        </div>

        {/* ─── DESKTOP LAYOUT ─── */}
        <div className="hidden md:flex min-h-screen bg-[#F4F6F1]">
          {/* Left: Hero Branding Panel */}
          <div className="w-[55%] relative overflow-hidden bg-[#111111] flex flex-col justify-between p-12">
            <img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=1600&auto=format&fit=crop"
              alt="Premium Fireworks" className="absolute inset-0 w-full h-full object-cover object-top opacity-40" />
            <div className="absolute inset-0 bg-gradient-to-br from-[#111111]/90 via-[#2C1E16]/70 to-transparent pointer-events-none" />

            {/* Brand Name */}
            <div className="relative z-10">
              <div className="bg-[#7A8F63] px-5 py-2 transform -skew-x-6 shadow-xl inline-block">
                <span className="text-white font-serif text-2xl italic font-bold tracking-widest block transform skew-x-6">Kannan Pattasu Kadai</span>
              </div>
            </div>

            {/* Central Headline */}
            <div className="relative z-10">
              <h1 className="text-white text-5xl font-black leading-tight tracking-tight drop-shadow-lg mb-6">
                INDIA'S #1<br />LUXURY<br />FASHION
              </h1>
              <p className="text-white/60 text-base leading-relaxed max-w-xs">
                Discover curated collections of premium crackers, gift boxes, and fashion crafted for the modern Indian customer.
              </p>
            </div>

            {/* Bottom Feature Pills */}
            <div className="relative z-10 flex flex-wrap gap-3">
              {['✦ Premium Brands', '✦ Luxury Crackers', '✦ Exclusive Offers'].map(f => (
                <div key={f} className="bg-white/10 border border-white/20 text-white/80 text-xs font-semibold px-4 py-2 rounded-full backdrop-blur-sm">
                  {f}
                </div>
              ))}
            </div>
          </div>

          {/* Right: Auth Card */}
          <div className="w-[45%] flex items-center justify-center p-12">
            <div className="w-full max-w-[420px]">
              {/* Logo on right side */}
              <div className="mb-8">
                <div className="font-serif text-3xl text-[#3E4A34] italic font-bold tracking-wider mb-1">Kannan Pattasu Kadai</div>
                <p className="text-[#3E4A34]/60 text-sm">Welcome back — Sign in to your account</p>
              </div>

              <div className="bg-white rounded-2xl p-8 shadow-[0_8px_40px_rgba(0,0,0,0.08)] border border-[#DDE5D3]/50">
                {AuthForm}
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }


  // Menu Item Component

  const MenuItem = ({ icon: Icon, title, subtitle, rightText, hasToggle, onClick }: any) => (
    <button onClick={onClick} className="w-full flex items-center justify-between p-4 bg-white border-b border-[#DDE5D3]/50 hover:bg-[#F4F6F1]/50 transition-colors last:border-b-0">
      <div className="flex items-center gap-4">
        <Icon className="w-5 h-5 text-[#3E4A34]/70" />
        <div className="text-left">
          <div className="text-sm md:text-base font-medium text-[#3E4A34]">{title}</div>
          {subtitle && <div className="text-xs text-[#3E4A34]/60 mt-0.5">{subtitle}</div>}
        </div>
      </div>
      <div className="flex items-center gap-3">
        {rightText && <span className="text-xs font-medium text-[#3E4A34]/50">{rightText}</span>}
        {hasToggle ? (
          <div className="w-10 h-6 bg-[#DDE5D3] rounded-full relative">
            <div className="w-5 h-5 bg-white rounded-full absolute left-0.5 top-0.5 shadow-sm"></div>
          </div>
        ) : (
          <ChevronRight className="w-4 h-4 text-[#3E4A34]/40" />
        )}
      </div>
    </button>
  );

  const TabHeader = ({ title }: { title: string }) => (
    <div className="flex items-center gap-4 mb-6 sticky top-[72px] bg-[#F4F6F1] pt-4 pb-2 z-10 md:hidden">
      <button onClick={() => setActiveTab('overview')} className="p-2 -ml-2 hover:bg-[#DDE5D3]/50 rounded-full transition-colors text-[#3E4A34]">
        <ChevronRight className="w-6 h-6 rotate-180" />
      </button>
      <h2 className="font-serif text-2xl text-[#3E4A34]">{title}</h2>
    </div>
  );

  // Desktop Sidebar Nav Item
  const DesktopNavItem = ({ tab, icon: Icon, label }: { tab: string; icon: any; label: string }) => (
    <button
      onClick={() => setActiveTab(tab as any)}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeTab === tab
          ? 'bg-[#2C1E16] text-white shadow-md'
          : 'text-[#3E4A34] hover:bg-[#DDE5D3]/50'
        }`}
    >
      <Icon className="w-4 h-4 flex-shrink-0" />
      {label}
    </button>
  );

  // Full Page Settings View (Bypasses Dashboard Layout — Mobile Only)
  if (user && activeTab === 'settings') {
    const isFormValid = userProfile?.displayName && userProfile?.phoneNumber;

    return (
      <div className="min-h-[100dvh] bg-[#F4F6F1] flex flex-col font-sans selection:bg-[#7A8F63]/20">
        {/* Desktop Navbar */}
        <div className="hidden md:block">
          <Navbar />
        </div>

        {/* Mobile Top Header */}
        <div className="px-4 py-4 flex items-center sticky top-0 z-20 bg-[#F4F6F1] md:hidden">
          <button onClick={() => setActiveTab('overview')} className="p-2 -ml-2 text-[#3E4A34] hover:bg-[#DDE5D3]/50 rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-bold text-[#3E4A34] ml-2 tracking-wide">Your Profile</h1>
        </div>

        {/* Desktop: sidebar + form / Mobile: full-page form */}
        <div className="flex-1 md:pt-28 pb-24 md:pb-12">
          <div className="max-w-7xl mx-auto px-4 md:px-8">
            <div className="md:flex md:gap-8 md:items-start">

              {/* Desktop Left Sidebar */}
              <aside className="hidden md:flex flex-col gap-2 w-64 shrink-0 sticky top-28">
                <div className="bg-[#2C1E16] rounded-2xl p-5 text-white mb-4">
                  <div className="flex items-center gap-3">
                    {user.photoURL ? (
                      <img src={user.photoURL} alt="Profile" className="w-12 h-12 rounded-full object-cover border-2 border-[#C8A96E]/50" />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#FBF6F3] to-[#DDE5D3] text-[#3E4A34] flex items-center justify-center text-xl font-serif border-2 border-[#C8A96E]/50 shrink-0">
                        {user.displayName?.[0] || user.email?.[0]?.toUpperCase() || '?'}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="font-bold text-sm truncate">{user.displayName || 'Guest'}</div>
                      <div className="text-white/50 text-xs truncate">{user.email}</div>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-white/10 flex items-center gap-2 text-[#C8A96E]">
                    <Crown className="w-4 h-4" />
                    <span className="text-xs font-semibold">Gold Member</span>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-3 border border-[#DDE5D3] shadow-sm space-y-1">
                  <p className="text-[10px] uppercase tracking-widest text-[#3E4A34]/40 px-4 pb-1">Shopping</p>
                  <DesktopNavItem tab="overview" icon={UserIcon} label="Overview" />
                  <DesktopNavItem tab="orders" icon={Package} label="My Orders" />
                  <DesktopNavItem tab="wishlist" icon={Heart} label="Wishlist" />
                  <DesktopNavItem tab="ai" icon={Sparkles} label="AI Assistant" />
                </div>

                <div className="bg-white rounded-2xl p-3 border border-[#DDE5D3] shadow-sm space-y-1">
                  <p className="text-[10px] uppercase tracking-widest text-[#3E4A34]/40 px-4 pb-1">Account</p>
                  <DesktopNavItem tab="settings" icon={SettingsIcon} label="Personal Details" />
                  <DesktopNavItem tab="adrockets" icon={MapPin} label="Address Book" />
                </div>

                <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-all">
                  <LogOut className="w-4 h-4" />
                  Log Out
                </button>
              </aside>

              {/* Main Content */}
              <div className="flex-1 min-w-0 relative pb-24 md:pb-0">
                {/* Desktop Section Title */}
                <div className="hidden md:flex items-center justify-between mb-6">
                  <h2 className="font-serif text-2xl text-[#3E4A34]">Personal Details</h2>
                  {formError && (
                    <div className="px-4 py-2 bg-green-50 text-green-700 text-sm rounded-xl border border-green-200 font-medium">
                      {formError}
                    </div>
                  )}
                </div>

                {/* Form Container */}
                <div className="max-w-md md:max-w-none w-full mx-auto flex-1 flex flex-col relative px-4 md:px-0 mt-2 md:mt-0">

                  {/* Floating Avatar */}
                  <div className="relative z-20 flex justify-center -mb-12 md:justify-start md:mb-0 md:pb-6">
                    <div className="relative">
                      <div className="w-[100px] h-[100px] md:w-[120px] md:h-[120px] rounded-full bg-gradient-to-br from-[#FBF6F3] to-[#DDE5D3] flex items-center justify-center border-4 border-white shadow-sm ring-1 ring-[#C8A96E]/50 overflow-hidden relative">
                        {user.photoURL ? (
                          <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-4xl md:text-5xl font-serif text-[#7A8F63]">{userProfile?.displayName?.[0] || 'K'}</span>
                        )}
                      </div>
                      <button className="absolute bottom-0 right-0 w-8 h-8 bg-white rounded-full shadow-md border border-[#DDE5D3]/60 flex items-center justify-center text-[#7A8F63] hover:bg-gray-50 transition-colors">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Mobile success message */}
                  {formError && (
                    <div className="mb-4 p-3 bg-green-50 text-green-700 text-sm rounded-xl border border-green-200 text-center font-medium md:hidden">
                      {formError}
                    </div>
                  )}

                  {/* White Form Card on mobile / flat on desktop */}
                  <div className="bg-white rounded-[24px] md:rounded-2xl flex-1 pt-16 md:pt-6 px-5 pb-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] md:shadow-sm border border-[#DDE5D3]/40 mb-4">
                    <div className="space-y-1 md:grid md:grid-cols-2 md:gap-x-6 md:gap-y-2 md:space-y-0">
                      <FloatingInput
                        label="Name"
                        value={userProfile?.displayName || ''}
                        onChange={(e: any) => setUserProfile(p => p ? { ...p, displayName: e.target.value } : null)}
                        isClearable
                      />
                      <FloatingInput
                        label="Mobile"
                        type="tel"
                        value={userProfile?.phoneNumber || ''}
                        onChange={(e: any) => setUserProfile(p => p ? { ...p, phoneNumber: e.target.value } : null)}
                        actionText="CHANGE"
                      />
                      <FloatingInput
                        label="Email"
                        type="email"
                        value={userProfile?.email || ''}
                        onChange={(e: any) => setUserProfile(p => p ? { ...p, email: e.target.value } : null)}
                        actionText="CHANGE"
                        disabled
                      />
                      <FloatingInput
                        label="Date of birth"
                        type="text"
                        placeholder="DD/MM/YYYY"
                        value={userProfile?.dob || ''}
                        onChange={(e: any) => setUserProfile(p => p ? { ...p, dob: e.target.value } : null)}
                        isClearable
                      />
                      <FloatingInput
                        label="Anniversary"
                        type="text"
                        placeholder="DD/MM/YYYY"
                        value={userProfile?.anniversary || ''}
                        onChange={(e: any) => setUserProfile(p => p ? { ...p, anniversary: e.target.value } : null)}
                      />
                      <FloatingInput
                        label="Gender"
                        value={userProfile?.gender || 'Male'}
                        onChange={(e: any) => setUserProfile(p => p ? { ...p, gender: e.target.value as any } : null)}
                        options={['Male', 'Female', 'Other']}
                      />
                    </div>

                    {/* Desktop Save Button */}
                    <div className="hidden md:block mt-8">
                      <button
                        onClick={async () => {
                          if (!user || !userProfile) return;
                          setIsSubmitting(true);
                          try {
                            await updateUserProfile(user.uid, {
                              displayName: userProfile.displayName,
                              phoneNumber: userProfile.phoneNumber,
                              dob: userProfile.dob,
                              anniversary: userProfile.anniversary,
                              gender: userProfile.gender
                            });
                            setFormError('Profile updated successfully!');
                            setTimeout(() => setFormError(''), 3000);
                          } catch (e) { console.error(e); }
                          setIsSubmitting(false);
                        }}
                        disabled={isSubmitting || !isFormValid}
                        className={`px-10 py-3.5 rounded-xl text-sm uppercase tracking-widest font-bold transition-all flex items-center justify-center gap-2 ${isFormValid && !isSubmitting
                            ? 'bg-[#7A8F63] text-white hover:bg-[#3E4A34] shadow-lg shadow-[#7A8F63]/20'
                            : 'bg-[#F4F6F1] text-[#3E4A34]/40 cursor-not-allowed'
                          }`}
                      >
                        {isSubmitting ? <div className="w-5 h-5 border-2 border-[#3E4A34]/30 border-t-[#3E4A34] rounded-full animate-spin" /> : 'Save Changes'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Mobile Sticky Action Bar */}
                <div className="fixed bottom-0 left-0 right-0 bg-white p-4 border-t border-[#DDE5D3] z-[100] md:hidden" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 20px) + 16px)' }}>
                  <div className="max-w-md mx-auto">
                    <button
                      onClick={async () => {
                        if (!user || !userProfile) return;
                        setIsSubmitting(true);
                        try {
                          await updateUserProfile(user.uid, {
                            displayName: userProfile.displayName,
                            phoneNumber: userProfile.phoneNumber,
                            dob: userProfile.dob,
                            anniversary: userProfile.anniversary,
                            gender: userProfile.gender
                          });
                          setFormError('Profile updated successfully!');
                          setTimeout(() => setFormError(''), 3000);
                        } catch (e) { console.error(e); }
                        setIsSubmitting(false);
                      }}
                      disabled={isSubmitting || !isFormValid}
                      className={`w-full py-4 rounded-xl text-sm uppercase tracking-widest font-bold transition-all flex items-center justify-center gap-2 ${isFormValid && !isSubmitting
                          ? 'bg-[#7A8F63] text-white hover:bg-[#3E4A34] shadow-lg shadow-[#7A8F63]/20'
                          : 'bg-[#F4F6F1] text-[#3E4A34]/40 cursor-not-allowed'
                        }`}
                    >
                      {isSubmitting ? <div className="w-5 h-5 border-2 border-[#3E4A34]/30 border-t-[#3E4A34] rounded-full animate-spin" /> : 'Update profile'}
                    </button>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    );
  }

  // LOGGED IN STATE: Profile Dashboard with Desktop Sidebar Layout

  return (
    <div className="min-h-screen bg-[#F4F6F1] flex flex-col">
      <Navbar />

      <main className={`flex-1 w-full ${activeTab === 'ai' ? 'pt-0 md:pt-28 pb-0' : 'pt-32 md:pt-28 pb-24 md:pb-12'}`}>

        <div className={activeTab === 'ai' ? "w-full" : "max-w-7xl mx-auto px-4 md:px-8"}>

          {/* Desktop Layout: Sidebar + Content */}
          <div className={activeTab === 'ai' ? "w-full" : "md:flex md:gap-8 md:items-start"}>

            {/* Desktop Left Sidebar */}
            {activeTab !== 'ai' && (
              <aside className="hidden md:flex flex-col gap-2 w-64 shrink-0 sticky top-28">
              {/* Mini Profile Card */}
              <div className="bg-[#2C1E16] rounded-2xl p-5 text-white mb-4">
                <div className="flex items-center gap-3">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt="Profile" className="w-12 h-12 rounded-full object-cover border-2 border-[#C8A96E]/50" />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#FBF6F3] to-[#DDE5D3] text-[#3E4A34] flex items-center justify-center text-xl font-serif border-2 border-[#C8A96E]/50 shrink-0">
                      {user.displayName?.[0] || user.email?.[0]?.toUpperCase() || '?'}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="font-bold text-sm truncate">{user.displayName || 'Guest'}</div>
                    <div className="text-white/50 text-xs truncate">{user.email}</div>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-white/10 flex items-center gap-2 text-[#C8A96E]">
                  <Crown className="w-4 h-4" />
                  <span className="text-xs font-semibold">Gold Member</span>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-3 border border-[#DDE5D3] shadow-sm space-y-1">
                <p className="text-[10px] uppercase tracking-widest text-[#3E4A34]/40 px-4 pb-1">Shopping</p>
                <DesktopNavItem tab="overview" icon={UserIcon} label="Overview" />
                <DesktopNavItem tab="orders" icon={Package} label="My Orders" />
                <DesktopNavItem tab="wishlist" icon={Heart} label="Wishlist" />
                <DesktopNavItem tab="ai" icon={Sparkles} label="AI Assistant" />
              </div>

              <div className="bg-white rounded-2xl p-3 border border-[#DDE5D3] shadow-sm space-y-1">
                <p className="text-[10px] uppercase tracking-widest text-[#3E4A34]/40 px-4 pb-1">Account</p>
                <DesktopNavItem tab="settings" icon={SettingsIcon} label="Personal Details" />
                <DesktopNavItem tab="adrockets" icon={MapPin} label="Address Book" />
              </div>

              <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-all">
                <LogOut className="w-4 h-4" />
                Log Out
              </button>
            </aside>
          )}

            {/* Main Content Area */}
            <div className="flex-1 min-w-0">
              <AnimatePresence mode="wait">
                {activeTab === 'overview' ? (
                  <motion.div
                    key="overview"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-4 md:space-y-5"
                  >
                    {/* Zomato-style Dark Profile Card */}
                    <div className="bg-[#2C1E16] rounded-2xl p-5 md:p-6 text-white relative overflow-hidden shadow-lg shadow-[#2C1E16]/20">
                      {/* Decorative Pattern */}
                      <div className="absolute right-0 top-0 opacity-10 pointer-events-none">
                        <svg width="200" height="200" viewBox="0 0 100 100" className="w-64 h-64 -mt-10 -mr-10">
                          <pattern id="diamonds" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                            <polygon points="10,0 20,10 10,20 0,10" fill="currentColor" stroke="none" />
                          </pattern>
                          <rect x="0" y="0" width="100" height="100" fill="url(#diamonds)" />
                        </svg>
                      </div>

                      <div className="flex items-center gap-4 md:gap-5 relative z-10">
                        {user.photoURL ? (
                          <img src={user.photoURL} alt="Profile" className="w-16 h-16 md:w-20 md:h-20 rounded-full object-cover border-2 border-[#C8A96E]/50 shadow-md" />
                        ) : (
                          <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-gradient-to-br from-[#FBF6F3] to-[#DDE5D3] text-[#3E4A34] flex items-center justify-center text-2xl md:text-3xl font-serif shadow-md border-2 border-[#C8A96E]/50 shrink-0">
                            {user.displayName?.[0] || user.email?.[0]?.toUpperCase() || '?'}
                          </div>
                        )}
                        <div>
                          <h1 className="text-xl md:text-2xl font-bold font-serif mb-1">{user.displayName || 'Kannan Pattasu Kadai Guest'}</h1>
                          <p className="text-sm text-white/70 truncate max-w-[200px] sm:max-w-xs">{user.email}</p>
                          <button onClick={() => setActiveTab('settings')} className="text-xs text-[#C8A96E] hover:text-white transition-colors mt-2 flex items-center gap-0.5 uppercase tracking-widest font-medium">
                            Edit profile <ChevronRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-6 border-t border-white/10 pt-4 flex items-center justify-between relative z-10">
                        <div className="flex items-center gap-2 text-[#C8A96E]">
                          <Crown className="w-5 h-5" /> <span className="font-semibold text-sm">Kannan Pattasu Kadai Gold Member</span>
                        </div>
                        <div className="bg-[#C8A96E]/10 border border-[#C8A96E]/30 text-[#C8A96E] px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1 cursor-pointer hover:bg-[#C8A96E]/20 transition-colors">
                          saved ₹{userProfile?.totalSavings?.toFixed(0) || '0'} <ChevronRight className="w-3 h-3" />
                        </div>
                      </div>
                    </div>

                    {/* Two Horizontal Stat Cards */}
                    <div className="grid grid-cols-2 gap-3 md:gap-4">
                      <div className="bg-white rounded-2xl p-4 md:p-5 shadow-sm border border-[#DDE5D3] flex flex-col justify-center cursor-pointer hover:border-[#7A8F63] transition-colors" onClick={() => setActiveTab('orders')}>
                        <div className="flex items-center gap-2.5 mb-2">
                          <div className="w-8 h-8 rounded-full bg-[#F4F6F1] flex items-center justify-center"><Package className="w-4 h-4 text-[#3E4A34]" /></div>
                          <span className="text-sm font-semibold text-[#3E4A34]">Total Orders</span>
                        </div>
                        <div className="text-[#7A8F63] font-bold text-lg md:text-xl pl-[42px]">{userOrders.length}</div>
                      </div>
                      <div className="bg-white rounded-2xl p-4 md:p-5 shadow-sm border border-[#DDE5D3] flex flex-col justify-center cursor-pointer hover:border-[#7A8F63] transition-colors" onClick={() => setActiveTab('wishlist')}>
                        <div className="flex items-center gap-2.5 mb-2">
                          <div className="w-8 h-8 rounded-full bg-[#F4F6F1] flex items-center justify-center"><Heart className="w-4 h-4 text-[#3E4A34]" /></div>
                          <span className="text-sm font-semibold text-[#3E4A34]">Saved Items</span>
                        </div>
                        <div className="text-[#C8A96E] text-xs font-semibold pl-[42px] mt-0.5">{wishlistIds.length} styles saved</div>
                      </div>
                    </div>

                    {/* Shopping Activity Group — Mobile Only (Desktop uses sidebar) */}
                    <div className="bg-white rounded-2xl shadow-sm border border-[#DDE5D3] overflow-hidden md:hidden">
                      <div className="p-4 border-b border-[#DDE5D3]/50 flex items-center gap-3 bg-[#FBF6F3]">
                        <div className="w-1 h-5 bg-[#7A8F63] rounded-full"></div>
                        <h2 className="font-semibold text-[#3E4A34]">Shopping Activity</h2>
                      </div>
                      <div className="flex flex-col">
                        <MenuItem icon={ShoppingBag} title="Your orders" onClick={() => setActiveTab('orders')} />
                        <MenuItem icon={Heart} title="Your wishlist" onClick={() => setActiveTab('wishlist')} />
                        <MenuItem icon={MessageSquare} title="AI Assistant" onClick={() => setActiveTab('ai')} />
                      </div>
                    </div>

                    {/* Preferences & Settings Group — Mobile Only (Desktop uses sidebar) */}
                    <div className="bg-white rounded-2xl shadow-sm border border-[#DDE5D3] overflow-hidden md:hidden">
                      <div className="p-4 border-b border-[#DDE5D3]/50 flex items-center gap-3 bg-[#FBF6F3]">
                        <div className="w-1 h-5 bg-[#7A8F63] rounded-full"></div>
                        <h2 className="font-semibold text-[#3E4A34]">Account & Preferences</h2>
                      </div>
                      <div className="flex flex-col">
                        <MenuItem icon={UserIcon} title="Personal details" onClick={() => setActiveTab('settings')} />
                        <MenuItem icon={MapPin} title="Address book" onClick={() => setActiveTab('adrockets')} />
                        <MenuItem icon={Bell} title="Notifications" hasToggle={true} onClick={() => { }} />
                        <MenuItem icon={SettingsIcon} title="Appearance" rightText="Light" onClick={() => { }} />
                      </div>
                    </div>

                    {/* Logout — Mobile Only (Desktop uses sidebar) */}
                    <div className="bg-white rounded-2xl shadow-sm border border-[#DDE5D3] overflow-hidden mb-8 md:hidden">
                      <button onClick={handleLogout} className="w-full flex items-center gap-4 p-4 text-red-600 hover:bg-red-50 transition-colors font-medium">
                        <LogOut className="w-5 h-5" />
                        <span>Log out</span>
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className={activeTab === 'ai' 
                      ? "w-full min-h-[85vh] md:min-h-0 bg-white overflow-hidden"
                      : activeTab === 'orders' || activeTab === 'adrockets' || activeTab === 'wishlist'
                        ? "min-h-[60vh] mb-8 w-full md:bg-white md:border md:border-[#DDE5D3] md:rounded-2xl md:p-8 md:shadow-sm" 
                        : "bg-white border border-[#DDE5D3] rounded-2xl p-4 md:p-8 shadow-sm min-h-[60vh] mb-8"}
                  >
                    {/* ORDERS TAB */}
                    {activeTab === 'orders' && (
                      <div>
                        <TabHeader title="My Orders" />
                        {userOrders.length === 0 ? (
                          <div className="text-center py-16 bg-[#F4F6F1]/50 rounded-xl border border-dashed border-[#DDE5D3]">
                            <Package className="w-12 h-12 text-[#3E4A34]/20 mx-auto mb-4" />
                            <h3 className="text-[#3E4A34] font-medium mb-1">No orders yet</h3>
                            <p className="text-[#3E4A34]/50 text-sm mb-6">Start your collection today.</p>
                            <Link href="/shop" className="inline-block px-8 py-3 bg-[#7A8F63] text-white rounded-xl text-sm font-medium hover:bg-[#3E4A34] transition-colors">
                              Go to Shop
                            </Link>
                          </div>
                        ) : (
                          <div className="space-y-6">
                            {userOrders.map((order) => (
                              <div key={order.id} className="bg-white border border-[#DDE5D3] rounded-[16px] shadow-sm overflow-hidden flex flex-col hover:border-[#7A8F63]/50 transition-colors">
                                <div className="flex">
                                  {/* Vertical Accent Bar */}
                                  <div className="w-1.5 bg-[#7A8F63] shrink-0" />

                                  <div className="flex-1 p-4 md:p-5">
                                    {/* Top Row: Title & Status */}
                                    <div className="flex justify-between items-start mb-1">
                                      <h3 className="font-bold text-[#3E4A34] text-base">Order #{order.orderId}</h3>
                                      <span className={`px-2 py-1 rounded-[4px] text-[10px] uppercase tracking-widest font-bold flex items-center gap-1 ${order.orderStatus === 'Delivered' ? 'bg-[#24963F]/10 text-[#24963F]' :
                                          order.orderStatus === 'Shipped' ? 'bg-blue-50 text-blue-600' :
                                            order.orderStatus === 'Verified' || order.orderStatus === 'Processing' ? 'bg-[#C8A96E]/10 text-[#C8A96E]' :
                                              'bg-[#F4F6F1] text-[#3E4A34]/60'
                                        }`}>
                                        {order.orderStatus === 'Delivered' && <div className="w-1.5 h-1.5 rounded-full bg-[#24963F]" />}
                                        {order.orderStatus}
                                      </span>
                                    </div>

                                    {/* Meta Info Row */}
                                    <div className="flex justify-between items-center text-xs text-[#3E4A34]/60 mb-3">
                                      <span>{order.createdAt ? new Date((order.createdAt as any).seconds * 1000).toLocaleDateString() : '—'}</span>
                                      <span className="font-medium">Total: ₹{order.total.toLocaleString()}</span>
                                    </div>

                                    {/* Separator */}
                                    <div className="h-px bg-[#DDE5D3]/50 w-full mb-3" />

                                    {/* Items Summary */}
                                    <div className="text-sm text-[#3E4A34] mb-4 line-clamp-2 leading-relaxed">
                                      {order.items.map(item => `${item.quantity} x ${item.name}`).join(', ')}
                                    </div>

                                    {/* Bottom Actions Row */}
                                    <div className="flex justify-between items-center mt-auto pt-2">
                                      <button
                                        onClick={() => printInvoice(order)}
                                        className="text-[11px] uppercase tracking-widest text-[#7A8F63] font-bold hover:text-[#3E4A34] transition-colors flex items-center gap-1"
                                      >
                                        Invoice <ChevronRight className="w-3 h-3" />
                                      </button>

                                      <Link href={`/order-confirmation?id=${order.orderId}`} className="px-5 py-2 bg-[#F4F6F1] text-[#3E4A34] rounded-full text-[11px] font-bold uppercase tracking-widest hover:bg-[#DDE5D3] transition-colors border border-[#DDE5D3]/50">
                                        Track Order
                                      </Link>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* WISHLIST TAB - Exact Shop Page UI */}
                    {activeTab === 'wishlist' && (
                      <div className="flex flex-col -mx-4 md:mx-0 min-h-screen md:min-h-0 bg-white md:bg-transparent">
                        
                        {/* Mobile Shop-style Header */}
                        <div className="md:hidden sticky top-0 z-40">
                          <div className="bg-[#7A8F63] text-white py-2 px-4 text-[10px] font-bold tracking-[0.2em] uppercase text-center">
                            FREE SHIPPING ON ALL ORDERS ABOVE ₹999
                          </div>
                          <div className="bg-white border-b border-[#DDE5D3]/50 shadow-sm">
                            <div className="flex items-center px-4 py-3 gap-3">
                              <button onClick={() => setActiveTab('overview')} className="text-[#3E4A34] p-1"><ArrowLeft className="w-5 h-5" /></button>
                              <div className="flex-1 bg-[#F4F6F1] rounded-lg px-3 py-2 flex items-center gap-2 border border-[#DDE5D3]/50">
                                <SearchIcon className="w-4 h-4 text-[#3E4A34]/50" />
                                <input placeholder="Search wishlist..." className="w-full bg-transparent outline-none text-sm text-[#3E4A34]" />
                              </div>
                              <Link href="/cart" className="relative text-[#3E4A34] p-1">
                                <ShoppingBag className="w-5 h-5" />
                              </Link>
                            </div>
                            
                            {/* Filter Chips Placeholder (Matches Shop Page UI) */}
                            <div className="flex gap-2 overflow-x-auto hide-scrollbar px-4 pb-3 pt-1">
                              <button className="flex-none flex items-center gap-1 border border-[#DDE5D3] rounded-lg px-3 py-1.5 text-[11px] font-bold text-[#3E4A34] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
                                Sort <ChevronDown className="w-3 h-3" />
                              </button>
                              <button className="flex-none flex items-center gap-1.5 border border-[#3E4A34] rounded-lg px-3 py-1.5 text-[11px] font-bold text-white bg-[#3E4A34] shadow-sm">
                                <Heart className="fill-white w-3 h-3" /> My List
                              </button>
                              <div className="flex-none flex items-center gap-1 border border-[#DDE5D3] rounded-lg px-3 py-1.5 text-[11px] font-bold text-[#3E4A34] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
                                {products.filter(p => wishlistIds.includes(p.id)).length} Products
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Desktop Header Match */}
                        <div className="hidden md:block mb-8">
                           <div className="flex items-center justify-between">
                             <h2 className="font-serif text-3xl text-[#3E4A34]">My Wishlist</h2>
                             <div className="text-sm text-[#3E4A34]/50 font-medium">
                               {products.filter(p => wishlistIds.includes(p.id)).length} items saved
                             </div>
                           </div>
                        </div>

                        {/* Grid Content */}
                        <div className="px-3 md:px-0 py-4 md:py-0">
                          {wishlistIds.length === 0 ? (
                            <div className="text-center py-16 bg-[#F4F6F1]/50 md:rounded-xl border-y md:border border-dashed border-[#DDE5D3] -mx-4 md:mx-0">
                              <Heart className="w-12 h-12 text-[#3E4A34]/20 mx-auto mb-4" />
                              <h3 className="text-[#3E4A34] font-medium mb-1">Your wishlist is empty</h3>
                              <p className="text-[#3E4A34]/50 text-sm mb-6">Save items you love to build your perfect celebration.</p>
                              <Link href="/shop" className="inline-block px-8 py-3 bg-[#7A8F63] text-white rounded-xl text-sm font-medium hover:bg-[#3E4A34] transition-colors">
                                Discover Styles
                              </Link>
                            </div>
                          ) : (
                            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 md:gap-6">
                              {products
                                .filter(p => wishlistIds.includes(p.id))
                                .map((product, i) => (
                                  <ProductCard key={product.id} product={product} index={i} />
                                ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* AI ASSISTANT TAB - Perfect Full-Screen Overlay for Mobile */}
                    {activeTab === 'ai' && (
                      <div className="fixed inset-0 z-[100] bg-white md:relative md:inset-auto md:z-10 flex flex-col h-full md:h-[750px] w-full md:bg-white md:border md:border-[#DDE5D3] md:rounded-2xl md:shadow-xl overflow-hidden">
                        {/* Perfect Mobile Header (Overlay style) */}
                        <div className="md:hidden sticky top-0 bg-white border-b border-[#DDE5D3]/50 z-30 px-4 py-4 flex items-center gap-3 shadow-sm">
                          <div className="w-10 h-10 bg-[#2C1E16] rounded-xl flex items-center justify-center shadow-lg">
                            <Sparkles className="w-5 h-5 text-[#C8A96E]" />
                          </div>
                          <div className="flex-1">
                            <h2 className="font-serif text-xl text-[#3E4A34] leading-none">Kannan Pattasu Kadai AI</h2>
                            <span className="text-[10px] text-[#7A8F63] font-bold uppercase tracking-widest">Active Stylist</span>
                          </div>
                          <button onClick={() => setActiveTab('overview')} className="w-10 h-10 rounded-full bg-[#F4F6F1] flex items-center justify-center text-[#3E4A34] hover:bg-[#DDE5D3] transition-all">
                            <Plus className="w-6 h-6 rotate-45" />
                          </button>
                        </div>
                        
                        {/* Desktop Header (Dashboard style) */}
                        <div className="hidden md:flex items-center justify-between px-8 py-6 border-b border-[#DDE5D3]/30 bg-white">
                           <div className="flex items-center gap-3">
                             <div className="w-10 h-10 bg-[#2C1E16] rounded-xl flex items-center justify-center shadow-lg">
                               <Sparkles className="w-5 h-5 text-[#C8A96E]" />
                             </div>
                             <div>
                               <h2 className="font-serif text-xl text-[#3E4A34] leading-none">Kannan Pattasu Kadai AI</h2>
                               <span className="text-[10px] text-[#7A8F63] font-bold uppercase tracking-widest">Active Stylist</span>
                             </div>
                           </div>
                           <div className="flex items-center gap-2">
                             <button className="p-2 text-[#3E4A34]/40 hover:text-[#7A8F63] transition-colors"><Edit2 className="w-4 h-4" /></button>
                             <button className="p-2 text-[#3E4A34]/40 hover:text-[#7A8F63] transition-colors"><SettingsIcon className="w-4 h-4" /></button>
                           </div>
                        </div>

                        <div className="flex-1 flex flex-col min-h-0 relative">
                          {!isChatting ? (
                            <div className="flex-1 flex flex-col items-center justify-center text-center p-6 md:p-10 max-w-4xl mx-auto w-full">
                              <div className="w-20 h-20 bg-[#2C1E16] rounded-[24px] flex items-center justify-center shadow-2xl mb-8 rotate-3">
                                <Sparkles className="w-10 h-10 text-[#C8A96E]" />
                              </div>
                              <h3 className="font-serif text-4xl text-[#3E4A34] mb-6 leading-tight">Your AI Fashion Assistant</h3>
                              <p className="text-[#3E4A34]/60 text-base max-w-lg mx-auto mb-12 leading-relaxed">
                                Experience personalized luxury celebrating. Ask me to find the perfect gift, suggest seasonal trends, or curate an gift box for your next event.
                              </p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-2xl mb-8 px-4">
                                {[
                                  { title: 'Find a gift', desc: 'Curated gift ideas for loved ones', icon: ShoppingBag },
                                  { title: 'Trend report', desc: 'Latest premium fireworks trends', icon: Sparkles },
                                  { title: 'Style advice', desc: 'Personalized gift box combinations', icon: UserIcon },
                                  { title: 'New arrivals', desc: 'Browse the newest collections', icon: Package }
                                ].map(item => (
                                  <button
                                    key={item.title}
                                    onClick={() => { setIsChatting(true); handleSendChatMessage(undefined, item.title); }}
                                    className="group flex flex-col items-start p-5 bg-white border border-[#DDE5D3] rounded-[20px] hover:border-[#7A8F63] hover:bg-[#FBF6F3] transition-all shadow-sm text-left"
                                  >
                                    <div className="w-10 h-10 bg-[#F4F6F1] rounded-xl flex items-center justify-center mb-3 group-hover:bg-[#7A8F63] transition-colors">
                                      <item.icon className="w-5 h-5 text-[#7A8F63] group-hover:text-white transition-colors" />
                                    </div>
                                    <span className="text-sm font-bold text-[#3E4A34] mb-1">"{item.title}"</span>
                                    <span className="text-[11px] text-[#3E4A34]/50">{item.desc}</span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          ) : (
                            <div className="flex-1 overflow-y-auto p-4 md:p-10 space-y-10 no-scrollbar scroll-smooth">
                              <div className="max-w-4xl mx-auto w-full space-y-10">
                                {messages.map((msg, i) => (
                                  <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    key={i}
                                    className={`flex gap-5 md:gap-8 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
                                  >
                                    {/* Avatar */}
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-md ${
                                      msg.role === 'user' ? 'bg-[#3E4A34] text-white' : 'bg-[#2C1E16] text-[#C8A96E]'
                                    }`}>
                                      {msg.role === 'user' ? <UserIcon className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
                                    </div>

                                    {/* Message Bubble */}
                                    <div className={`max-w-[85%] md:max-w-[80%] p-5 rounded-2xl text-sm md:text-base leading-relaxed ${
                                      msg.role === 'user' 
                                        ? 'bg-[#FBF6F3] text-[#3E4A34] border border-[#DDE5D3]/30 rounded-tr-none' 
                                        : 'bg-white text-[#3E4A34] border border-[#DDE5D3]/50 rounded-tl-none shadow-sm'
                                    }`}>
                                      {msg.content}
                                    </div>
                                  </motion.div>
                                ))}
                                {isAiTyping && (
                                  <div className="flex gap-5 md:gap-8">
                                    <div className="w-10 h-10 rounded-xl bg-[#2C1E16] text-[#C8A96E] flex items-center justify-center shrink-0 shadow-md">
                                      <Sparkles className="w-5 h-5" />
                                    </div>
                                    <div className="bg-white border border-[#DDE5D3]/50 p-5 rounded-2xl rounded-tl-none flex gap-2 shadow-sm">
                                      <span className="w-2 h-2 bg-[#7A8F63] rounded-full animate-bounce" />
                                      <span className="w-2 h-2 bg-[#7A8F63] rounded-full animate-bounce [animation-delay:0.2s]" />
                                      <span className="w-2 h-2 bg-[#7A8F63] rounded-full animate-bounce [animation-delay:0.4s]" />
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          )}

                          {/* Floating ChatGPT-style Input Area */}
                          <div className="p-4 md:p-8 bg-gradient-to-t from-white via-white to-transparent">
                            <form
                              onSubmit={handleSendChatMessage}
                              className="max-w-4xl mx-auto relative group"
                            >
                              <div className="flex items-center gap-3 bg-white border border-[#DDE5D3] rounded-[28px] p-2 pl-5 pr-2 shadow-2xl shadow-black/10 group-focus-within:border-[#7A8F63] group-focus-within:ring-4 group-focus-within:ring-[#7A8F63]/5 transition-all">
                                <button type="button" className="p-3 text-[#3E4A34]/30 hover:text-[#7A8F63] transition-colors rounded-full hover:bg-[#F4F6F1]">
                                  <Plus className="w-6 h-6" />
                                </button>
                                <input
                                  value={chatInput}
                                  onChange={(e) => setChatInput(e.target.value)}
                                  onFocus={() => setIsChatting(true)}
                                  placeholder="How can I help you with your style today?"
                                  className="flex-1 bg-transparent border-none outline-none py-4 text-base text-[#3E4A34] placeholder-[#3E4A34]/30"
                                />
                                <button
                                  type="submit"
                                  disabled={!chatInput.trim() || isAiTyping}
                                  className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                                    chatInput.trim() ? 'bg-[#3E4A34] text-white shadow-xl scale-100 hover:scale-105 active:scale-95' : 'bg-[#DDE5D3] text-white cursor-not-allowed scale-90 opacity-50'
                                  }`}
                                >
                                  <Send className="w-5 h-5" />
                                </button>
                              </div>
                              <div className="text-[11px] text-[#3E4A34]/40 text-center mt-4 font-medium tracking-wide">
                                Kannan Pattasu Kadai AI can provide personalized celebrating advice. <span className="text-[#7A8F63] underline cursor-pointer">Learn more</span>
                              </div>
                            </form>
                          </div>
                        </div>
                      </div>
                    )}


                    {/* ADDRESSES TAB */}
                    {activeTab === 'adrockets' && (
                      <div className="w-full pb-10">
                        <TabHeader title="My Adrockets" />

                        {/* Top Action Buttons - Full screen on mobile, card on desktop */}
                        <div className="bg-white md:rounded-2xl md:shadow-sm overflow-hidden md:border border-[#DDE5D3] mb-6 mt-4 -mx-4 md:mx-0 border-y md:border-x">
                          <button
                            onClick={() => setShowAddressModal(true)}
                            className="w-full flex items-center justify-between p-5 border-b border-[#DDE5D3]/50 hover:bg-[#FBF6F3] transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <Plus className="w-5 h-5 text-[#7A8F63]" />
                              <span className="font-semibold text-[#7A8F63]">Add Address</span>
                            </div>
                            <ChevronRight className="w-4 h-4 text-[#3E4A34]/30" />
                          </button>
                          <button
                            className="w-full flex items-center justify-between p-5 hover:bg-[#FBF6F3] transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-6 h-6 bg-[#C8A96E] rounded-md flex items-center justify-center text-[10px] font-bold text-white leading-none">
                                Kannan Pattasu Kadai
                              </div>
                              <span className="font-semibold text-[#7A8F63]">Import adrockets from checkout</span>
                            </div>
                            <ChevronRight className="w-4 h-4 text-[#3E4A34]/30" />
                          </button>
                        </div>

                        <h3 className="text-xs font-semibold text-[#3E4A34]/60 uppercase tracking-[0.2em] mb-4 pl-1">Saved Adrockets</h3>

                        {/* Adrockets List - Full screen on mobile, cards on desktop */}
                        <div className="space-y-px md:space-y-4 -mx-4 md:mx-0">
                          {userProfile?.savedAdrockets?.map((addr) => {
                            const Icon = addr.label === 'Home' ? Home : addr.label === 'Work' ? Briefcase : addr.label === 'College' ? Building : MapPin;
                            return (
                              <div key={addr.id} className="bg-white md:rounded-[20px] p-5 md:shadow-sm md:border border-[#DDE5D3] border-b md:border-b-0">
                                <div className="flex gap-4">
                                  <div className="flex flex-col items-center shrink-0 mt-0.5">
                                    <div className="w-10 h-10 rounded-full bg-[#FBF6F3] flex items-center justify-center">
                                      <Icon className="w-5 h-5 text-[#3E4A34]" />
                                    </div>
                                    {addr.distance && <span className="text-[10px] text-[#3E4A34]/60 mt-1 font-medium">{addr.distance}</span>}
                                  </div>
                                  <div className="flex-1">
                                    <div className="flex items-center justify-between mb-1">
                                      <h4 className="font-bold text-[#3E4A34] text-base">{addr.label}</h4>
                                      <div className="flex items-center gap-1">
                                         <button className="p-2 text-[#7A8F63] hover:bg-[#FBF6F3] rounded-full transition-colors">
                                           <MoreHorizontal className="w-4 h-4" />
                                         </button>
                                         <button className="p-2 text-[#7A8F63] hover:bg-[#FBF6F3] rounded-full transition-colors">
                                           <Share2 className="w-4 h-4" />
                                         </button>
                                      </div>
                                    </div>
                                    <p className="text-sm text-[#3E4A34]/80 leading-relaxed mb-1 pr-4">{addr.street ? `${addr.street}, ` : ''}{addr.fullAddress}</p>
                                    <p className="text-xs text-[#3E4A34]/60 font-medium tracking-wide">PH: +91-{addr.phone}</p>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                          
                          {(!userProfile?.savedAdrockets || userProfile.savedAdrockets.length === 0) && (
                            <div className="text-center py-12 bg-white/50 border-y md:border border-dashed border-[#DDE5D3] md:rounded-[20px] mx-4 md:mx-0">
                              <MapPin className="w-10 h-10 text-[#3E4A34]/20 mx-auto mb-3" />
                              <p className="text-[#3E4A34]/50 text-sm">No saved adrockets found.</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>{/* End Main Content Area */}
          </div>{/* End Desktop Flex Layout */}
        </div>{/* End max-w-7xl container */}
      </main>

      <Footer />

      <AddressMapModal
        isOpen={showAddressModal}
        onClose={() => setShowAddressModal(false)}
        initialName={userProfile?.displayName}
        initialPhone={userProfile?.phoneNumber}
        onSave={async (newAddress) => {
          if (user?.uid) {
            await saveUserAddress(user.uid, newAddress);
            // Optimistically update UI
            setUserProfile(prev => prev ? {
              ...prev,
              savedAdrockets: [...(prev.savedAdrockets || []), newAddress]
            } : null);
          }
          setShowAddressModal(false);
        }}
      />
    </div>
  );
}
