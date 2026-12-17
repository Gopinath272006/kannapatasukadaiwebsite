import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, Package, Grid, Play, Award, Tag, Megaphone,
  ShoppingCart, FileText, LogOut, Menu, X, Sparkles, TrendingUp,
  Users, DollarSign, ChevronRight, Settings
} from "lucide-react";
import { ProductsSection } from "./sections/ProductsSection";
import { CategoriesSection } from "./sections/CategoriesSection";
import { VideosSection } from "./sections/VideosSection";
import { BrandsSection } from "./sections/BrandsSection";
import { OffersSection } from "./sections/OffersSection";
import { AnnouncementsSection } from "./sections/AnnouncementsSection";
import { BannersSection } from "./sections/BannersSection";
import { OrdersSection } from "./sections/OrdersSection";
import { InvoicesSection } from "./sections/InvoicesSection";
import { SettingsSection } from "./sections/SettingsSection";
import { apiRequest } from "@/lib/apiClient";

type Section = "overview" | "products" | "categories" | "videos" | "banners" | "brands" | "offers" | "announcements" | "orders" | "invoices" | "settings";

const NAV = [
  { id: "overview" as Section, label: "Overview", icon: LayoutDashboard },
  { id: "products" as Section, label: "Products", icon: Package },
  { id: "categories" as Section, label: "Categories", icon: Grid },
  { id: "videos" as Section, label: "Demo Videos", icon: Play },
  { id: "banners" as Section, label: "Banners", icon: Play },
  { id: "brands" as Section, label: "Brands", icon: Award },
  { id: "offers" as Section, label: "Offers & Promotions", icon: Tag },
  { id: "announcements" as Section, label: "Announcements", icon: Megaphone },
  { id: "orders" as Section, label: "Orders", icon: ShoppingCart },
  { id: "invoices" as Section, label: "Invoices", icon: FileText },
  { id: "settings" as Section, label: "Settings", icon: Settings },
];

const STATUS_DOT: Record<string, string> = {
  Delivered: "bg-green-500", Shipped: "bg-purple-400",
  Processing: "bg-blue-400", "Payment Pending": "bg-amber-400",
  "Under Verification": "bg-blue-400", Verified: "bg-green-400",
  Rejected: "bg-red-400", Cancelled: "bg-red-400",
};

interface AdminDashboardProps { onLogout: () => void; }

export function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [section, setSection] = useState<Section>("overview");
  const [mobileOpen, setMobileOpen] = useState(false);

  const SectionContent = () => {
    switch (section) {
      case "products": return <ProductsSection />;
      case "categories": return <CategoriesSection />;
      case "videos": return <VideosSection />;
      case "banners": return <BannersSection />;
      case "brands": return <BrandsSection />;
      case "offers": return <OffersSection />;
      case "announcements": return <AnnouncementsSection />;
      case "orders": return <OrdersSection />;
      case "invoices": return <InvoicesSection />;
      case "settings": return <SettingsSection />;
      default: return <Overview setSection={setSection} />;
    }
  };

  const Sidebar = ({ mobile = false }) => (
    <div className={`${mobile ? "flex flex-col h-full" : "hidden lg:flex flex-col h-full"}`}>
      {/* Logo */}
      <div className="px-6 py-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 bg-[#E4C7BC]/20 rounded-xl flex items-center justify-center">
            <Sparkles className="h-4 w-4 text-[#E4C7BC]" />
          </div>
          <div>
            <div className="font-serif italic text-white text-sm">Kannan Pattasu Kadai</div>
            <div className="text-white/40 text-[9px] tracking-widest uppercase">Admin Panel</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        {NAV.map(item => {
          const Icon = item.icon;
          const active = section === item.id;
          return (
            <button key={item.id} onClick={() => { setSection(item.id); setMobileOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all text-left ${active ? "bg-white/15 text-white" : "text-white/50 hover:bg-white/8 hover:text-white/80"}`}>
              <Icon className={`h-4 w-4 flex-shrink-0 ${active ? "text-[#E4C7BC]" : ""}`} />
              <span>{item.label}</span>
              {active && <ChevronRight className="h-3 w-3 ml-auto opacity-60" />}
            </button>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="px-3 py-5 border-t border-white/10 space-y-1">
        <a href="/" className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-white/50 hover:bg-white/8 hover:text-white/80 transition-all">
          <Sparkles className="h-4 w-4" /> View Site
        </a>
        <button onClick={onLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-white/50 hover:bg-red-500/20 hover:text-red-300 transition-all">
          <LogOut className="h-4 w-4" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-[#F4F6F1] overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 bg-[#3E4A34] flex-col flex-shrink-0">
        <Sidebar />
      </aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-black/50 lg:hidden" />
            <motion.aside initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "tween", duration: 0.25 }}
              className="fixed left-0 top-0 bottom-0 z-50 w-64 bg-[#3E4A34] flex flex-col lg:hidden">
              <Sidebar mobile />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="bg-white border-b border-[#DDE5D3] px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileOpen(true)} className="lg:hidden p-2 hover:bg-[#F4F6F1] rounded-lg transition-colors">
              <Menu className="h-5 w-5 text-[#3E4A34]" />
            </button>
            <div>
              <h1 className="font-serif text-lg text-[#3E4A34]">{NAV.find(n => n.id === section)?.label || "Overview"}</h1>
              <p className="text-[10px] text-[#3E4A34]/50 tracking-wider uppercase hidden sm:block">Kannan Pattasu Kadai · Admin</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 bg-[#F4F6F1] px-4 py-2 rounded-xl">
              <div className="h-7 w-7 bg-[#7A8F63] rounded-lg flex items-center justify-center">
                <span className="text-white text-xs font-medium">A</span>
              </div>
              <span className="text-sm text-[#3E4A34]">Admin</span>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto px-6 py-8">
          <AnimatePresence mode="wait">
            <motion.div key={section} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
              <SectionContent />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

function Overview({ setSection }: { setSection: (s: Section) => void }) {
  const [orders, setOrders] = useState<any[]>([]);
  const [productCount, setProductCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await apiRequest<{ orders: any[]; productCount: number }>(
          "/api/admin/overview",
          { admin: true },
        );
        if (!cancelled) {
          setOrders(data.orders || []);
          setProductCount(data.productCount || 0);
        }
      } catch {
        // Leave empty if unauthorized or unavailable
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const totalRevenue = orders.reduce((s: number, o: any) => s + (o.total || 0), 0);
  const thisMonth = orders.filter((o: any) => {
    const ts =
      typeof o.createdAt?.seconds === "number"
        ? o.createdAt.seconds * 1000
        : o.createdAt?.toDate?.() || o.createdAt;
    if (!ts) return false;
    const d = new Date(ts);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const STATS = [
    { label: "Total Revenue", value: `₹${totalRevenue.toLocaleString()}`, change: `${orders.length} orders`, icon: DollarSign },
    { label: "Orders This Month", value: `${thisMonth.length}`, change: `of ${orders.length} total`, icon: ShoppingCart },
    { label: "Total Products", value: `${productCount}`, change: "live", icon: Package },
    { label: "Pending Verification", value: `${orders.filter((o: any) => o.orderStatus === "Under Verification").length}`, change: "action needed", icon: Users },
  ];

  const RECENT_ORDERS = orders.slice(0, 5).map((o: any) => ({
    id: o.orderId || o.id,
    customer: o.customerName || "Unknown",
    amount: `₹${(o.total || 0).toFixed(2)}`,
    status: o.orderStatus || "Pending",
  }));

  return (
    <div>
      <div className="mb-8">
        <div className="text-[10px] tracking-[0.25em] uppercase text-[#3E4A34]/50 mb-1">Welcome back</div>
        <h2 className="font-serif text-3xl text-[#3E4A34]">Dashboard Overview</h2>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {STATS.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className="bg-white border border-[#DDE5D3] rounded-2xl p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="h-10 w-10 bg-[#7A8F63]/10 rounded-xl flex items-center justify-center">
                  <Icon className="h-5 w-5 text-[#7A8F63]" />
                </div>
                <span className="text-xs font-medium text-[#7A8F63] bg-[#7A8F63]/10 px-2 py-0.5 rounded-full">{stat.change}</span>
              </div>
              <div className="font-serif text-2xl text-[#3E4A34] mb-0.5">{stat.value}</div>
              <div className="text-xs text-[#3E4A34]/50">{stat.label}</div>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent orders */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="lg:col-span-2 bg-white border border-[#DDE5D3] rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#DDE5D3]">
            <h3 className="font-serif text-base text-[#3E4A34]">Recent Orders</h3>
            <button onClick={() => setSection("orders")} className="text-xs text-[#7A8F63] hover:underline">View all</button>
          </div>
          <div className="divide-y divide-[#DDE5D3]">
            {RECENT_ORDERS.length === 0 ? (
              <div className="px-6 py-8 text-center text-sm text-[#3E4A34]/40">No orders yet</div>
            ) : RECENT_ORDERS.map((order, i) => (
              <motion.div key={order.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 + i * 0.07 }}
                className="flex items-center justify-between px-6 py-3.5 hover:bg-[#F4F6F1] transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`h-2 w-2 rounded-full ${STATUS_DOT[order.status] || "bg-gray-400"}`} />
                  <div>
                    <div className="text-sm font-medium text-[#3E4A34]">{order.id}</div>
                    <div className="text-xs text-[#3E4A34]/50">{order.customer}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-[#3E4A34]">{order.amount}</div>
                  <div className="text-xs text-[#3E4A34]/50">{order.status}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Quick links */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="bg-white border border-[#DDE5D3] rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#DDE5D3]">
            <h3 className="font-serif text-base text-[#3E4A34]">Quick Actions</h3>
          </div>
          <div className="p-4 space-y-2">
            {NAV.filter(n => n.id !== "overview").map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.button key={item.id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 + i * 0.05 }}
                  onClick={() => setSection(item.id)}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-[#F4F6F1] transition-colors text-left group">
                  <div className="h-8 w-8 bg-[#7A8F63]/10 rounded-lg flex items-center justify-center group-hover:bg-[#7A8F63] transition-colors">
                    <Icon className="h-4 w-4 text-[#7A8F63] group-hover:text-white transition-colors" />
                  </div>
                  <span className="text-sm text-[#3E4A34]">{item.label}</span>
                  <ChevronRight className="h-4 w-4 text-[#DDE5D3] ml-auto group-hover:text-[#7A8F63] transition-colors" />
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
