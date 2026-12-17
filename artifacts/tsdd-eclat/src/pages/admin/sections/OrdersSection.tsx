import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, CheckCircle2, XCircle, Clock, Eye, X, Truck, Printer } from "lucide-react";
import { subscribeToOrders, updateOrderStatus } from "@/lib/orders";
import { printInvoice } from "@/lib/invoice";
import type { Order, OrderStatus } from "@/lib/types";

const STATUS_COLORS: Record<string, string> = {
  "Payment Pending": "bg-amber-100 text-amber-700",
  "Under Verification": "bg-blue-100 text-blue-700",
  "Verified": "bg-green-100 text-green-700",
  "Rejected": "bg-red-100 text-red-700",
  "Processing": "bg-purple-100 text-purple-700",
  "Shipped": "bg-indigo-100 text-indigo-700",
  "Delivered": "bg-emerald-100 text-emerald-700",
  "Cancelled": "bg-gray-100 text-gray-600",
};

export function OrdersSection() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<string>("all");
  const [viewOrder, setViewOrder] = useState<Order | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const unsub = subscribeToOrders((list) => { setOrders(list); setLoading(false); });
      return () => unsub();
    } catch { setLoading(false); return undefined; }
  }, []);

  const filtered = orders.filter(o => {
    const matchSearch = !search || (o.orderId || '').toLowerCase().includes(search.toLowerCase()) || (o.customerName || '').toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || o.orderStatus === filter;
    return matchSearch && matchFilter;
  });

  const handleStatus = async (orderId: string, status: OrderStatus) => {
    setUpdatingId(orderId);
    try { 
      await updateOrderStatus(orderId, status); 
      if (viewOrder?.orderId === orderId) setViewOrder(prev => prev ? { ...prev, orderStatus: status } : null); 
    } catch (err) { console.error(err); }
    setUpdatingId(null);
  };

  if (loading) return <div className="space-y-4">{[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-[#DDE5D3] rounded-xl animate-pulse" />)}</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6"><div><h2 className="font-serif text-2xl text-[#3E4A34]">Orders</h2><p className="text-xs text-[#3E4A34]/50 mt-0.5">{orders.length} total orders</p></div></div>

      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1"><Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#3E4A34]/40" /><input type="text" placeholder="Search orders..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-11 pr-4 py-3 bg-white border border-[#DDE5D3] rounded-xl text-sm text-[#3E4A34] placeholder-[#3E4A34]/30 outline-none focus:border-[#7A8F63] transition-colors" /></div>
        <select value={filter} onChange={e => setFilter(e.target.value)} className="px-4 py-3 bg-white border border-[#DDE5D3] rounded-xl text-sm text-[#3E4A34] outline-none focus:border-[#7A8F63] transition-colors">
          <option value="all">All Statuses</option>
          {["Under Verification", "Verified", "Processing", "Shipped", "Delivered", "Rejected", "Cancelled", "Payment Pending"].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="bg-white border border-[#DDE5D3] rounded-2xl overflow-hidden"><div className="overflow-x-auto"><table className="w-full"><thead><tr className="border-b border-[#DDE5D3] bg-[#F4F6F1]">
        <th className="text-left px-5 py-3.5 text-[10px] tracking-widest uppercase text-[#3E4A34]/50">Order ID</th>
        <th className="text-left px-5 py-3.5 text-[10px] tracking-widest uppercase text-[#3E4A34]/50">Customer</th>
        <th className="text-left px-5 py-3.5 text-[10px] tracking-widest uppercase text-[#3E4A34]/50">Amount</th>
        <th className="text-left px-5 py-3.5 text-[10px] tracking-widest uppercase text-[#3E4A34]/50">Payment</th>
        <th className="text-left px-5 py-3.5 text-[10px] tracking-widest uppercase text-[#3E4A34]/50">Status</th>
        <th className="px-5 py-3.5" />
      </tr></thead><tbody><AnimatePresence>
        {filtered.map((order, i) => (
          <motion.tr key={order.orderId} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className="border-b border-[#DDE5D3] last:border-0 hover:bg-[#F4F6F1] transition-colors">
            <td className="px-5 py-3.5 text-sm font-mono font-medium text-[#3E4A34]">{order.orderId}</td>
            <td className="px-5 py-3.5"><div className="text-sm text-[#3E4A34]">{order.customerName}</div><div className="text-xs text-[#3E4A34]/40">{order.email}</div></td>
            <td className="px-5 py-3.5 text-sm font-medium text-[#3E4A34]">₹{(order.total || 0).toFixed(2)}</td>
            <td className="px-5 py-3.5 text-xs text-[#3E4A34]/60">{order.paymentMethod}</td>
            <td className="px-5 py-3.5">
              <select
                value={order.orderStatus}
                onChange={(e) => handleStatus(order.orderId, e.target.value as OrderStatus)}
                disabled={updatingId === order.orderId}
                className={`text-[10px] px-3 py-1.5 rounded-full font-bold outline-none cursor-pointer appearance-none transition-opacity ${updatingId === order.orderId ? 'opacity-50' : ''} ${STATUS_COLORS[order.orderStatus] || "bg-gray-100 text-gray-500"}`}
                style={{ textAlignLast: 'center' }}
              >
                {["Payment Pending", "Under Verification", "Verified", "Processing", "Shipped", "Delivered", "Cancelled", "Rejected"].map(s => (
                  <option key={s} value={s} className="bg-white text-gray-800 font-medium">{s}</option>
                ))}
              </select>
            </td>
            <td className="px-5 py-3.5"><div className="flex items-center gap-1 justify-end">
              <button onClick={() => setViewOrder(order)} className="p-2 hover:bg-[#7A8F63]/10 rounded-lg transition-colors text-[#3E4A34]/40 hover:text-[#7A8F63]"><Eye className="h-4 w-4" /></button>
            </div></td>
          </motion.tr>
        ))}
      </AnimatePresence></tbody></table></div></div>

      <AnimatePresence>{viewOrder && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }} className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-[#DDE5D3]"><h3 className="font-serif text-xl text-[#3E4A34]">Order #{viewOrder.orderId}</h3><button onClick={() => setViewOrder(null)} className="p-2 hover:bg-[#F4F6F1] rounded-lg"><X className="h-4 w-4 text-[#3E4A34]/50" /></button></div>
            <div className="p-6 space-y-5">
              <div className="flex items-center gap-3"><span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_COLORS[viewOrder.orderStatus] || ""}`}>{viewOrder.orderStatus}</span><span className="text-xs text-[#3E4A34]/40">{viewOrder.paymentMethod}</span></div>
              <div className="grid grid-cols-2 gap-4">
                {[["Customer", viewOrder.customerName], ["Email", viewOrder.email], ["Phone", viewOrder.phone], ["City", viewOrder.city]].map(([l, v]) => (
                  <div key={l}><p className="text-[9px] tracking-widest uppercase text-[#3E4A34]/40 mb-0.5">{l}</p><p className="text-sm text-[#3E4A34]">{v || '—'}</p></div>
                ))}
              </div>
              <div><p className="text-[9px] tracking-widest uppercase text-[#3E4A34]/40 mb-0.5">Address</p><p className="text-sm text-[#3E4A34]">{viewOrder.address}, {viewOrder.city}, {viewOrder.state} - {viewOrder.pincode}</p></div>
              {viewOrder.transactionId && <div><p className="text-[9px] tracking-widest uppercase text-[#3E4A34]/40 mb-0.5">Transaction ID</p><p className="text-sm font-mono text-[#3E4A34]">{viewOrder.transactionId}</p></div>}
              {viewOrder.paymentScreenshotUrl && <div><p className="text-[9px] tracking-widest uppercase text-[#3E4A34]/40 mb-1">Payment Screenshot</p><img src={viewOrder.paymentScreenshotUrl} alt="Payment proof" className="max-h-40 rounded-lg border border-[#DDE5D3]" /></div>}
              <div className="border-t border-[#DDE5D3] pt-4"><p className="text-[9px] tracking-widest uppercase text-[#3E4A34]/40 mb-2">Items ({viewOrder.items?.length || 0})</p>
                {viewOrder.items?.map((item, i) => (<div key={i} className="flex justify-between py-1.5 text-sm"><span className="text-[#3E4A34]">{item.name} × {item.quantity}</span><span className="text-[#3E4A34]">₹{(item.price * item.quantity).toFixed(2)}</span></div>))}
              </div>
              <div className="border-t border-[#DDE5D3] pt-3 space-y-1">
                <div className="flex justify-between text-sm"><span className="text-[#3E4A34]/60">Subtotal</span><span className="text-[#3E4A34]">₹{(viewOrder.subtotal || 0).toFixed(2)}</span></div>
                {viewOrder.discount > 0 && <div className="flex justify-between text-sm"><span className="text-green-600">Discount</span><span className="text-green-600">-₹{viewOrder.discount.toFixed(2)}</span></div>}
                <div className="flex justify-between text-sm"><span className="text-[#3E4A34]/60">Shipping</span><span className="text-[#3E4A34]">{viewOrder.shipping === 0 ? 'Free' : `₹${viewOrder.shipping}`}</span></div>
                <div className="flex justify-between font-serif text-lg border-t border-[#DDE5D3] pt-2 mt-2"><span className="text-[#3E4A34]">Total</span><span className="text-[#3E4A34]">₹{(viewOrder.total || 0).toFixed(2)}</span></div>
              </div>
            </div>
            <div className="p-6 border-t border-[#DDE5D3] bg-gray-50 flex items-center gap-4">
              <div className="flex-1">
                <label className="block text-[9px] tracking-widest uppercase text-[#3E4A34]/40 mb-1">Update Tracking Status</label>
                <select 
                  value={viewOrder.orderStatus} 
                  onChange={(e) => handleStatus(viewOrder.orderId, e.target.value as OrderStatus)}
                  disabled={updatingId === viewOrder.orderId}
                  className="w-full px-4 py-2.5 bg-white border border-[#DDE5D3] rounded-xl text-sm font-medium text-[#3E4A34] outline-none focus:border-[#7A8F63] shadow-sm"
                >
                  {["Payment Pending", "Under Verification", "Verified", "Processing", "Shipped", "Delivered", "Cancelled", "Rejected"].map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <button onClick={() => printInvoice(viewOrder)} className="px-6 py-2.5 border border-[#DDE5D3] text-[#3E4A34] bg-white rounded-xl text-sm font-medium hover:bg-[#F4F6F1] transition-colors flex items-center justify-center gap-2 shadow-sm mt-4">
                <Printer className="h-4 w-4 text-[#7A8F63]" /> Print Invoice
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}</AnimatePresence>
    </div>
  );
}
