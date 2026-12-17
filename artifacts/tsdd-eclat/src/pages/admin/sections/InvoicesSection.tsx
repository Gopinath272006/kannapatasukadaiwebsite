import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileText, Download, Search, Loader2, Plus, X, Trash2, CheckCircle2, Eye } from "lucide-react";
import { subscribeToOrders, subscribeToInvoices } from "@/lib/orders";
import { apiRequest } from "@/lib/apiClient";
import type { Order, CartItem } from "@/lib/types";
import useFirebaseProducts from "@/hooks/useFirebaseProducts";
import { format } from "date-fns";

// ─── Invoice Preview Component ───
function InvoicePreview({ order }: { order: Order }) {
  const date = order.createdAt?.toDate
    ? order.createdAt.toDate()
    : new Date(order.createdAt?.seconds ? order.createdAt.seconds * 1000 : Date.now());

  return (
    <div style={{ fontFamily: "Georgia, serif", color: "#3E4A34", fontSize: "14px", lineHeight: 1.6 }}>
      {/* Header */}
      <div style={{ borderBottom: "2px solid #7A8F63", paddingBottom: "20px", marginBottom: "20px", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: "26px", fontStyle: "italic", color: "#3E4A34" }}>Kannan Pattasu Kadai</div>
          <div style={{ fontSize: "10px", color: "#3E4A3499", letterSpacing: "3px", textTransform: "uppercase" as const, marginTop: "4px" }}>Tax Invoice</div>
        </div>
        <div style={{ textAlign: "right" as const }}>
          <div style={{ fontSize: "13px", fontWeight: "bold" }}>#{order.orderId}</div>
          <div style={{ fontSize: "11px", color: "#3E4A3499", marginTop: "4px" }}>{format(date, "dd MMMM yyyy")}</div>
          <span style={{ display: "inline-block", marginTop: "6px", padding: "2px 10px", background: "#7A8F6315", color: "#7A8F63", fontSize: "10px", borderRadius: "4px", border: "1px solid #7A8F6330" }}>{order.orderStatus}</span>
        </div>
      </div>

      {/* Bill To & Payment */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "24px" }}>
        <div>
          <div style={{ fontSize: "9px", color: "#3E4A3460", textTransform: "uppercase" as const, letterSpacing: "2px", marginBottom: "6px" }}>Bill To</div>
          <div style={{ fontWeight: "bold", fontSize: "14px" }}>{order.customerName}</div>
          <div style={{ fontSize: "12px", color: "#3E4A3480", marginTop: "4px" }}>{order.address && order.address !== "-" ? `${order.address},` : ""}</div>
          <div style={{ fontSize: "12px", color: "#3E4A3480" }}>{order.city !== "-" ? `${order.city}` : ""}{order.state !== "-" ? `, ${order.state}` : ""} {order.pincode !== "-" ? `- ${order.pincode}` : ""}</div>
          <div style={{ fontSize: "12px", color: "#3E4A3480", marginTop: "4px" }}>{order.phone}</div>
          {order.email && order.email !== "-" && <div style={{ fontSize: "11px", color: "#3E4A3460", marginTop: "2px" }}>{order.email}</div>}
        </div>
        <div style={{ textAlign: "right" as const }}>
          <div style={{ fontSize: "9px", color: "#3E4A3460", textTransform: "uppercase" as const, letterSpacing: "2px", marginBottom: "6px" }}>Payment Info</div>
          <div style={{ fontSize: "12px" }}>{order.paymentMethod}</div>
          {order.transactionId && <div style={{ fontSize: "11px", color: "#3E4A3499", marginTop: "4px", fontFamily: "monospace" }}>TXN: {order.transactionId}</div>}
        </div>
      </div>

      {/* Items Table */}
      <table style={{ width: "100%", borderCollapse: "collapse" as const, marginBottom: "20px" }}>
        <thead>
          <tr style={{ borderBottom: "1px solid #DDE5D3" }}>
            <th style={{ textAlign: "left" as const, padding: "8px 0", fontSize: "9px", color: "#3E4A3460", textTransform: "uppercase" as const, letterSpacing: "2px" }}>Item</th>
            <th style={{ textAlign: "center" as const, padding: "8px", fontSize: "9px", color: "#3E4A3460", textTransform: "uppercase" as const, letterSpacing: "2px", width: "60px" }}>Qty</th>
            <th style={{ textAlign: "center" as const, padding: "8px", fontSize: "9px", color: "#3E4A3460", textTransform: "uppercase" as const, letterSpacing: "2px", width: "80px" }}>Rate</th>
            <th style={{ textAlign: "right" as const, padding: "8px 0", fontSize: "9px", color: "#3E4A3460", textTransform: "uppercase" as const, letterSpacing: "2px", width: "90px" }}>Amount</th>
          </tr>
        </thead>
        <tbody>
          {(order.items || []).map((item, i) => (
            <tr key={i} style={{ borderBottom: "1px solid #F4F6F1" }}>
              <td style={{ padding: "10px 0", fontSize: "13px" }}>{item.name}</td>
              <td style={{ textAlign: "center" as const, padding: "10px 8px", fontSize: "13px", color: "#3E4A3499" }}>{item.quantity}</td>
              <td style={{ textAlign: "center" as const, padding: "10px 8px", fontSize: "13px", color: "#3E4A3499" }}>₹{item.price.toFixed(2)}</td>
              <td style={{ textAlign: "right" as const, padding: "10px 0", fontSize: "13px", fontWeight: "bold" }}>₹{(item.price * item.quantity).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div style={{ borderTop: "2px solid #DDE5D3", paddingTop: "14px", display: "flex", flexDirection: "column" as const, alignItems: "flex-end", gap: "6px" }}>
        <div style={{ display: "flex", gap: "60px", fontSize: "12px" }}>
          <span style={{ color: "#3E4A3499" }}>Subtotal</span>
          <span>₹{(order.subtotal || 0).toFixed(2)}</span>
        </div>
        {order.discount > 0 && (
          <div style={{ display: "flex", gap: "60px", fontSize: "12px" }}>
            <span style={{ color: "#22c55e" }}>Discount</span>
            <span style={{ color: "#22c55e" }}>-₹{order.discount.toFixed(2)}</span>
          </div>
        )}
        <div style={{ display: "flex", gap: "60px", fontSize: "12px" }}>
          <span style={{ color: "#3E4A3499" }}>Shipping</span>
          <span>{order.shipping === 0 ? "Free" : `₹${order.shipping}`}</span>
        </div>
        <div style={{ display: "flex", gap: "60px", fontSize: "18px", borderTop: "1px solid #DDE5D3", paddingTop: "8px", marginTop: "4px" }}>
          <span style={{ fontWeight: "bold" }}>Total</span>
          <span style={{ fontWeight: "bold", color: "#7A8F63" }}>₹{(order.total || 0).toFixed(2)}</span>
        </div>
      </div>

      {/* Footer */}
      <div style={{ textAlign: "center" as const, marginTop: "32px", paddingTop: "16px", borderTop: "1px solid #F4F6F1" }}>
        <div style={{ fontSize: "11px", color: "#3E4A3460", fontStyle: "italic" }}>Thank you for your purchase · Kannan Pattasu Kadai</div>
      </div>
    </div>
  );
}

// ─── Main Section ───
export function InvoicesSection() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [invoices, setInvoices] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [generating, setGenerating] = useState<string | null>(null);
  const { products } = useFirebaseProducts();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [previewOrder, setPreviewOrder] = useState<Order | null>(null);

  const [form, setForm] = useState({
    customerName: "", phone: "", email: "", address: "", city: "", state: "", pincode: "",
    items: [{ id: "item-1", productId: "manual", name: "", price: 0, quantity: 1, image: "", size: "Single", color: "" }] as CartItem[],
    discount: 0, shipping: 0, paymentMethod: "Cash" as any
  });

  useEffect(() => {
    let unsubs: (() => void)[] = [];
    try {
      unsubs.push(subscribeToOrders((list) => { setOrders(list.filter(o => ["Verified", "Processing", "Shipped", "Delivered"].includes(o.orderStatus))); }));
      unsubs.push(subscribeToInvoices((list) => { setInvoices(list); }));
      setTimeout(() => setLoading(false), 800);
    } catch { setLoading(false); }
    return () => unsubs.forEach(u => u());
  }, []);

  const allItems = [...orders, ...invoices].sort((a, b) => {
    const timeA = a.createdAt?.seconds || 0;
    const timeB = b.createdAt?.seconds || 0;
    return timeB - timeA;
  });

  const filtered = allItems.filter(o => !search || (o.orderId || '').toLowerCase().includes(search.toLowerCase()) || (o.customerName || '').toLowerCase().includes(search.toLowerCase()));

  const generatePDF = async (order: Order) => {
    setGenerating(order.orderId);
    try {
      const { default: html2canvas } = await import("html2canvas");
      const { default: jsPDF } = await import("jspdf");

      const container = document.createElement("div");
      container.style.cssText = "position:fixed;top:-9999px;left:-9999px;width:800px;padding:48px;background:#fff;font-family:serif;";
      const date = order.createdAt?.toDate ? order.createdAt.toDate() : new Date(order.createdAt?.seconds ? order.createdAt.seconds * 1000 : Date.now());
      container.innerHTML = `
        <div style="border-bottom:2px solid #7A8F63;padding-bottom:24px;margin-bottom:24px;display:flex;justify-content:space-between;align-items:flex-start">
          <div><div style="font-size:28px;color:#3E4A34;font-style:italic">Kannan Pattasu Kadai</div><div style="font-size:10px;color:#3E4A3499;letter-spacing:3px;text-transform:uppercase;margin-top:4px">Tax Invoice</div></div>
          <div style="text-align:right"><div style="font-size:14px;color:#3E4A34;font-weight:600">#${order.orderId}</div><div style="font-size:11px;color:#3E4A3499;margin-top:4px">${date.toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}</div></div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-bottom:32px">
          <div><div style="font-size:10px;color:#3E4A3480;text-transform:uppercase;letter-spacing:2px;margin-bottom:8px">Bill To</div><div style="font-size:14px;color:#3E4A34;font-weight:600">${order.customerName}</div><div style="font-size:12px;color:#3E4A3499;margin-top:4px">${order.address || '-'}, ${order.city || '-'}</div><div style="font-size:12px;color:#3E4A3499">${order.state || '-'} - ${order.pincode || '-'}</div><div style="font-size:12px;color:#3E4A3499;margin-top:4px">${order.phone}</div></div>
          <div style="text-align:right"><div style="font-size:10px;color:#3E4A3480;text-transform:uppercase;letter-spacing:2px;margin-bottom:8px">Payment</div><div style="font-size:12px;color:#3E4A34">${order.paymentMethod}</div>${order.transactionId ? `<div style="font-size:11px;color:#3E4A3499;margin-top:4px;font-family:monospace">TXN: ${order.transactionId}</div>` : ''}<div style="margin-top:8px;display:inline-block;padding:4px 12px;background:#7A8F6310;color:#7A8F63;font-size:10px;border-radius:4px">${order.orderStatus}</div></div>
        </div>
        <table style="width:100%;border-collapse:collapse;margin-bottom:24px">
          <thead><tr style="border-bottom:1px solid #DDE5D3"><th style="text-align:left;padding:10px 0;font-size:10px;color:#3E4A3480;text-transform:uppercase;letter-spacing:2px">Item</th><th style="text-align:center;padding:10px;font-size:10px;color:#3E4A3480;text-transform:uppercase;letter-spacing:2px">Qty</th><th style="text-align:right;padding:10px 0;font-size:10px;color:#3E4A3480;text-transform:uppercase;letter-spacing:2px">Amount</th></tr></thead>
          <tbody>${(order.items || []).map(item => `<tr style="border-bottom:1px solid #F4F6F1"><td style="padding:12px 0;font-size:13px;color:#3E4A34">${item.name}</td><td style="text-align:center;padding:12px;font-size:13px;color:#3E4A3499">${item.quantity}</td><td style="text-align:right;padding:12px 0;font-size:13px;color:#3E4A34;font-weight:600">₹${(item.price * item.quantity).toFixed(2)}</td></tr>`).join('')}</tbody>
        </table>
        <div style="border-top:2px solid #DDE5D3;padding-top:16px;display:flex;flex-direction:column;align-items:flex-end;gap:6px">
          <div style="display:flex;gap:48px;font-size:12px"><span style="color:#3E4A3499">Subtotal</span><span style="color:#3E4A34">₹${(order.subtotal || 0).toFixed(2)}</span></div>
          ${order.discount > 0 ? `<div style="display:flex;gap:48px;font-size:12px"><span style="color:#22c55e">Discount</span><span style="color:#22c55e">-₹${order.discount.toFixed(2)}</span></div>` : ''}
          <div style="display:flex;gap:48px;font-size:12px"><span style="color:#3E4A3499">Shipping</span><span style="color:#3E4A34">${order.shipping === 0 ? 'Free' : `₹${order.shipping}`}</span></div>
          <div style="display:flex;gap:48px;font-size:18px;border-top:1px solid #DDE5D3;padding-top:8px;margin-top:4px"><span style="color:#3E4A34">Total</span><span style="color:#3E4A34;font-weight:700">₹${(order.total || 0).toFixed(2)}</span></div>
        </div>
        <div style="text-align:center;margin-top:40px;padding-top:24px;border-top:1px solid #F4F6F1"><div style="font-size:11px;color:#3E4A3460;font-style:italic">Thank you for your purchase · Kannan Pattasu Kadai</div></div>
      `;
      document.body.appendChild(container);
      const canvas = await html2canvas(container, { scale: 2, useCORS: true });
      document.body.removeChild(container);
      const pdf = new jsPDF("p", "mm", "a4");
      const imgData = canvas.toDataURL("image/png");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Invoice-${order.orderId}.pdf`);
    } catch (err) {
      console.error("Failed to generate invoice:", err);
      alert("Failed to generate invoice.");
    }
    setGenerating(null);
  };

  const subtotal = form.items.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const total = Math.max(0, subtotal - form.discount) + form.shipping;

  const handleSaveInvoice = async () => {
    if (!form.customerName || form.items.length === 0 || form.items.some(i => !i.name || i.price <= 0)) {
      alert("Please fill all required fields and ensure items have a valid price.");
      return;
    }
    setSaving(true);
    try {
      const cleanItems = form.items.map(({ productId: _pid, ...rest }) => rest);
      const res = await apiRequest<{ invoice: Order }>("/api/admin/invoices", {
        method: "POST",
        body: {
          customerName: form.customerName,
          phone: form.phone,
          email: form.email || "-",
          address: form.address || "-",
          city: form.city || "-",
          state: form.state || "-",
          pincode: form.pincode || "-",
          items: cleanItems,
          discount: form.discount,
          shipping: form.shipping,
          paymentMethod: form.paymentMethod,
        },
        admin: true,
      });
      setIsModalOpen(false);
      generatePDF({ ...res.invoice, createdAt: res.invoice.createdAt || new Date() } as Order);
      setForm({
        customerName: "", phone: "", email: "", address: "", city: "", state: "", pincode: "",
        items: [{ id: "item-1", productId: "manual", name: "", price: 0, quantity: 1, image: "", size: "Single", color: "" }],
        discount: 0, shipping: 0, paymentMethod: "Cash"
      });
    } catch (err) {
      console.error(err);
      alert("Failed to save invoice.");
    }
    setSaving(false);
  };

  if (loading) return <div className="space-y-4">{[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-[#DDE5D3] rounded-xl animate-pulse" />)}</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div><h2 className="font-serif text-2xl text-[#3E4A34]">Invoices</h2><p className="text-xs text-[#3E4A34]/50 mt-0.5">{allItems.length} total invoices</p></div>
        <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 px-5 py-2.5 bg-[#7A8F63] text-white rounded-xl text-sm font-medium hover:bg-[#A86F5C] transition-all shadow-sm">
          <Plus className="h-4 w-4" /> Create Manual Invoice
        </button>
      </div>
      <div className="relative mb-5"><Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#3E4A34]/40" /><input type="text" placeholder="Search by order ID or customer..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-11 pr-4 py-3 bg-white border border-[#DDE5D3] rounded-xl text-sm text-[#3E4A34] placeholder-[#3E4A34]/30 outline-none focus:border-[#7A8F63] transition-colors shadow-sm" /></div>

      <div className="space-y-3">
        {filtered.length === 0
          ? <div className="text-center py-10 text-sm text-[#3E4A34]/40">No invoices found.</div>
          : filtered.map((order, i) => (
            <motion.div key={order.orderId} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="bg-white border border-[#DDE5D3] rounded-2xl p-5 flex items-center gap-5 shadow-sm hover:shadow-md transition-shadow">
              <div className={`h-11 w-11 rounded-xl flex items-center justify-center flex-shrink-0 ${(order as any).isManualInvoice ? 'bg-purple-100 text-purple-600' : 'bg-[#7A8F63]/10 text-[#7A8F63]'}`}><FileText className="h-5 w-5" /></div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-sm font-mono font-medium text-[#3E4A34]">{order.orderId}</span>
                  {(order as any).isManualInvoice && <span className="text-[9px] px-2 py-0.5 bg-purple-100 text-purple-700 rounded-md font-bold uppercase tracking-wider">Manual</span>}
                  <span className="text-xs text-[#3E4A34]/40">·</span>
                  <span className="text-sm text-[#3E4A34]/60">{order.customerName}</span>
                </div>
                <div className="text-xs text-[#3E4A34]/40 mt-1">₹{(order.total || 0).toFixed(2)} · {order.paymentMethod}</div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button onClick={() => setPreviewOrder(order)} className="flex items-center gap-1.5 px-3 py-2.5 border border-[#DDE5D3] bg-white text-[#3E4A34] rounded-xl text-xs font-medium hover:bg-[#F4F6F1] transition-colors shadow-sm">
                  <Eye className="h-3.5 w-3.5 text-[#7A8F63]" /> Preview
                </button>
                <button onClick={() => generatePDF(order)} disabled={generating === order.orderId} className="flex items-center gap-1.5 px-3 py-2.5 border border-[#DDE5D3] bg-white text-[#3E4A34] rounded-xl text-xs font-medium hover:bg-[#F4F6F1] transition-colors disabled:opacity-60 shadow-sm">
                  {generating === order.orderId ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5 text-[#7A8F63]" />} PDF
                </button>
              </div>
            </motion.div>
          ))}
      </div>

      {/* ── Invoice Preview Modal ── */}
      <AnimatePresence>
        {previewOrder && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }} className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#DDE5D3] bg-[#F4F6F1]/60 shrink-0">
                <h3 className="font-serif text-lg text-[#3E4A34] flex items-center gap-2"><Eye className="w-4 h-4 text-[#7A8F63]" /> Invoice Preview</h3>
                <div className="flex items-center gap-2">
                  <button onClick={() => { generatePDF(previewOrder); }} disabled={generating === previewOrder.orderId} className="flex items-center gap-1.5 px-4 py-2 bg-[#7A8F63] text-white rounded-xl text-xs font-medium hover:bg-[#A86F5C] transition-colors disabled:opacity-60">
                    {generating === previewOrder.orderId ? <Loader2 className="h-3 w-3 animate-spin" /> : <Download className="h-3 w-3" />} Download PDF
                  </button>
                  <button onClick={() => setPreviewOrder(null)} className="p-2 hover:bg-[#DDE5D3] rounded-lg transition-colors"><X className="h-4 w-4 text-[#3E4A34]/50" /></button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-8 bg-white">
                <InvoicePreview order={previewOrder} />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Create Manual Invoice Modal ── */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }} className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
              <div className="flex items-center justify-between p-6 border-b border-[#DDE5D3] bg-[#F4F6F1]/50 shrink-0">
                <h3 className="font-serif text-xl text-[#3E4A34] flex items-center gap-2"><FileText className="w-5 h-5 text-[#7A8F63]" /> Create Manual Invoice</h3>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-[#DDE5D3] rounded-lg transition-colors"><X className="h-4 w-4 text-[#3E4A34]/50" /></button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-8">
                <section>
                  <h4 className="text-xs tracking-widest uppercase text-[#3E4A34]/40 mb-4 font-bold">Customer Details</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><label className="block text-xs uppercase text-[#3E4A34]/60 mb-1.5">Full Name *</label><input type="text" value={form.customerName} onChange={e => setForm(f => ({ ...f, customerName: e.target.value }))} className="w-full px-4 py-2.5 bg-[#F4F6F1] border border-[#DDE5D3] rounded-xl text-sm focus:border-[#7A8F63] outline-none" placeholder="John Doe" /></div>
                    <div><label className="block text-xs uppercase text-[#3E4A34]/60 mb-1.5">Phone *</label><input type="text" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className="w-full px-4 py-2.5 bg-[#F4F6F1] border border-[#DDE5D3] rounded-xl text-sm focus:border-[#7A8F63] outline-none" placeholder="+91 9876543210" /></div>
                    <div className="md:col-span-2"><label className="block text-xs uppercase text-[#3E4A34]/60 mb-1.5">Address</label><input type="text" value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} className="w-full px-4 py-2.5 bg-[#F4F6F1] border border-[#DDE5D3] rounded-xl text-sm focus:border-[#7A8F63] outline-none" placeholder="123 Main St" /></div>
                    <div><label className="block text-xs uppercase text-[#3E4A34]/60 mb-1.5">City</label><input type="text" value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} className="w-full px-4 py-2.5 bg-[#F4F6F1] border border-[#DDE5D3] rounded-xl text-sm focus:border-[#7A8F63] outline-none" placeholder="Chennai" /></div>
                    <div><label className="block text-xs uppercase text-[#3E4A34]/60 mb-1.5">Pincode</label><input type="text" value={form.pincode} onChange={e => setForm(f => ({ ...f, pincode: e.target.value }))} className="w-full px-4 py-2.5 bg-[#F4F6F1] border border-[#DDE5D3] rounded-xl text-sm focus:border-[#7A8F63] outline-none" placeholder="600001" /></div>
                  </div>
                </section>

                <section>
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-xs tracking-widest uppercase text-[#3E4A34]/40 font-bold">Line Items</h4>
                    <button onClick={() => setForm(f => ({ ...f, items: [...f.items, { id: `item-${Date.now()}`, productId: "manual", name: "", price: 0, quantity: 1, image: "", size: "Single", color: "" }] }))} className="text-xs font-medium text-[#7A8F63] hover:text-[#A86F5C] flex items-center gap-1"><Plus className="w-3 h-3" /> Add Item</button>
                  </div>
                  <div className="space-y-3">
                    {form.items.map((item, index) => (
                      <div key={item.id} className="flex gap-3 items-start p-3 bg-white border border-[#DDE5D3] rounded-xl flex-wrap">
                        <div className="flex-[2] min-w-[200px]">
                          <select value={item.productId} onChange={e => {
                            const newItems = [...form.items];
                            const val = e.target.value;
                            newItems[index].productId = val;
                            if (val !== "manual") {
                              const prod = products.find(p => p.id === val);
                              if (prod) { newItems[index].name = prod.name; newItems[index].price = prod.price; }
                            } else { newItems[index].name = ""; newItems[index].price = 0; }
                            setForm(f => ({ ...f, items: newItems }));
                          }} className="w-full px-3 py-2 bg-[#F4F6F1] border border-transparent rounded-lg text-sm focus:border-[#7A8F63] outline-none">
                            <option value="manual">Custom Item...</option>
                            {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                          </select>
                          {item.productId === "manual" && (
                            <input type="text" placeholder="Type custom item name" value={item.name} onChange={e => { const newItems = [...form.items]; newItems[index].name = e.target.value; setForm(f => ({ ...f, items: newItems })); }} className="w-full mt-2 px-3 py-2 bg-[#F4F6F1] border border-[#DDE5D3] rounded-lg text-sm focus:border-[#7A8F63] outline-none" />
                          )}
                        </div>
                        <div className="w-24"><input type="number" placeholder="Price" value={item.price || ''} onChange={e => { const newItems = [...form.items]; newItems[index].price = +e.target.value; setForm(f => ({ ...f, items: newItems })); }} className="w-full px-3 py-2 bg-[#F4F6F1] border border-transparent rounded-lg text-sm focus:border-[#7A8F63] outline-none" /></div>
                        <div className="w-20"><input type="number" placeholder="Qty" value={item.quantity || ''} onChange={e => { const newItems = [...form.items]; newItems[index].quantity = +e.target.value; setForm(f => ({ ...f, items: newItems })); }} className="w-full px-3 py-2 bg-[#F4F6F1] border border-transparent rounded-lg text-sm focus:border-[#7A8F63] outline-none text-center" /></div>
                        <button onClick={() => { const newItems = form.items.filter((_, i) => i !== index); setForm(f => ({ ...f, items: newItems })); }} className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg mt-0.5 transition-colors"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    ))}
                    {form.items.length === 0 && <div className="text-center py-6 text-xs text-[#3E4A34]/40 border border-dashed border-[#DDE5D3] rounded-xl">No items added. Click 'Add Item' to start.</div>}
                  </div>
                </section>

                <section className="bg-gray-50 border border-[#DDE5D3] rounded-xl p-5 grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <h4 className="text-xs tracking-widest uppercase text-[#3E4A34]/40 font-bold">Billing Details</h4>
                    <div><label className="block text-xs uppercase text-[#3E4A34]/60 mb-1.5">Payment Method</label><select value={form.paymentMethod} onChange={e => setForm(f => ({ ...f, paymentMethod: e.target.value as any }))} className="w-full px-4 py-2.5 bg-white border border-[#DDE5D3] rounded-xl text-sm focus:border-[#7A8F63] outline-none"><option value="Cash">Cash</option><option value="Manual UPI">Manual UPI</option><option value="Card">Card</option><option value="Manual Billing">Manual Billing / Other</option></select></div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center text-sm"><span className="text-[#3E4A34]/60">Subtotal</span><span className="text-[#3E4A34] font-medium">₹{subtotal.toFixed(2)}</span></div>
                    <div className="flex justify-between items-center text-sm"><span className="text-[#3E4A34]/60">Discount (₹)</span><input type="number" value={form.discount || ''} onChange={e => setForm(f => ({ ...f, discount: +e.target.value }))} className="w-24 px-2 py-1 bg-white border border-[#DDE5D3] rounded-md text-right text-sm focus:border-[#7A8F63] outline-none" /></div>
                    <div className="flex justify-between items-center text-sm"><span className="text-[#3E4A34]/60">Shipping (₹)</span><input type="number" value={form.shipping || ''} onChange={e => setForm(f => ({ ...f, shipping: +e.target.value }))} className="w-24 px-2 py-1 bg-white border border-[#DDE5D3] rounded-md text-right text-sm focus:border-[#7A8F63] outline-none" /></div>
                    <div className="flex justify-between items-center pt-3 border-t border-[#DDE5D3]"><span className="font-serif text-lg text-[#3E4A34]">Total</span><span className="font-serif text-xl text-[#7A8F63]">₹{total.toFixed(2)}</span></div>
                  </div>
                </section>
              </div>

              <div className="flex gap-3 p-6 border-t border-[#DDE5D3] bg-[#F4F6F1]/50 shrink-0">
                <button onClick={() => setIsModalOpen(false)} className="flex-1 py-3 border border-[#DDE5D3] bg-white text-[#3E4A34]/60 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors shadow-sm">Cancel</button>
                <button onClick={handleSaveInvoice} disabled={saving} className="flex-[2] py-3 bg-[#7A8F63] text-white rounded-xl text-sm font-medium hover:bg-[#A86F5C] transition-colors shadow-sm flex items-center justify-center gap-2 disabled:opacity-60">
                  {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><CheckCircle2 className="w-4 h-4" /> Generate & Save Invoice</>}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
