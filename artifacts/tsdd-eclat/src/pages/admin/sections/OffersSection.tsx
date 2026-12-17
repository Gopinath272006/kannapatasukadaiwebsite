import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Edit2, Trash2, X, Check, Tag } from "lucide-react";
import { createCatalogItem, deleteCatalogItem, updateCatalogItem } from "@/lib/apiClient";
import { compressImageToBase64 } from "@/lib/imageCompression";
import useFirebaseOffers from "@/hooks/useFirebaseOffers";

export function OffersSection() {
  const { offers, loading } = useFirebaseOffers();
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ title: "", subtitle: "", code: "", discount: 0, type: "percentage" as "percentage" | "fixed", minOrderAmount: 0, badge: "", order: 0, active: true, image: "" });
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const openAdd = () => { setForm({ title: "", subtitle: "", code: "", discount: 0, type: "percentage", minOrderAmount: 0, badge: "", order: 0, active: true, image: "" }); setEditId(null); setImageFile(null); setModalOpen(true); };
  const openEdit = (o: any) => { setForm({ title: o.title || "", subtitle: o.subtitle || "", code: o.code || "", discount: o.discount || 0, type: o.type || "percentage", minOrderAmount: o.minOrderAmount || 0, badge: o.badge || "", order: o.order || 0, active: o.active !== false, image: o.image || "" }); setEditId(o.id); setImageFile(null); setModalOpen(true); };

  const save = async () => {
    if (!form.title) return; setSaving(true);
    try {
      let imageUrl = form.image;
      if (imageFile) {
        imageUrl = await compressImageToBase64(imageFile, 800, 800, 0.7);
      }
      const data: any = { title: form.title, subtitle: form.subtitle, code: form.code.toUpperCase(), discount: Number(form.discount), type: form.type, minOrderAmount: Number(form.minOrderAmount), badge: form.badge, order: Number(form.order), active: form.active, image: imageUrl };
      if (editId) { await updateCatalogItem("offers", editId, data); } else { await createCatalogItem("offers", data); }
      setModalOpen(false);
    } catch (err) { console.error(err); alert("Failed to save."); }
    setSaving(false);
  };

  const remove = async (id: string) => { try { await deleteCatalogItem("offers", id); } catch (err) { console.error(err); } setDeleteId(null); };
  if (loading) return <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="h-24 bg-[#DDE5D3] rounded-xl animate-pulse" />)}</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6"><div><h2 className="font-serif text-2xl text-[#3E4A34]">Offers & Promotions</h2><p className="text-xs text-[#3E4A34]/50 mt-0.5">{offers.length} promotions</p></div>
        <button onClick={openAdd} className="flex items-center gap-2 px-5 py-2.5 bg-[#7A8F63] text-white rounded-xl text-sm font-medium hover:bg-[#A86F5C] transition-all"><Plus className="h-4 w-4" /> Add Offer</button></div>

      <div className="space-y-4"><AnimatePresence>
        {offers.map((offer: any, i: number) => (
          <motion.div key={offer.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ delay: i * 0.05 }} className={`bg-white border border-[#DDE5D3] rounded-2xl p-5 flex items-center gap-5 ${!offer.active ? 'opacity-50' : ''}`}>
            <div className="h-12 w-12 rounded-xl overflow-hidden bg-[#7A8F63]/10 flex items-center justify-center flex-shrink-0">
              {offer.image ? <img src={offer.image} alt={offer.title} className="w-full h-full object-cover" /> : <Tag className="h-5 w-5 text-[#7A8F63]" />}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-sm text-[#3E4A34]">{offer.title}</h3>
              <div className="flex items-center gap-3 mt-1">
                {offer.code && <span className="text-[10px] px-2 py-0.5 bg-[#7A8F63]/10 text-[#7A8F63] rounded font-mono font-medium">{offer.code}</span>}
                <span className="text-xs text-[#3E4A34]/50">{offer.discount}{offer.type === 'percentage' ? '%' : '₹'} off</span>
                {offer.minOrderAmount > 0 && <span className="text-xs text-[#3E4A34]/40">Min: ₹{offer.minOrderAmount}</span>}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => openEdit(offer)} className="p-2 hover:bg-[#7A8F63]/10 rounded-lg transition-colors text-[#3E4A34]/40 hover:text-[#7A8F63]"><Edit2 className="h-4 w-4" /></button>
              <button onClick={() => setDeleteId(offer.id)} className="p-2 hover:bg-red-50 rounded-lg transition-colors text-[#3E4A34]/40 hover:text-red-500"><Trash2 className="h-4 w-4" /></button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence></div>

      <AnimatePresence>{modalOpen && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }} className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-[#DDE5D3]"><h3 className="font-serif text-xl text-[#3E4A34]">{editId ? "Edit Offer" : "Add Offer"}</h3><button onClick={() => setModalOpen(false)} className="p-2 hover:bg-[#F4F6F1] rounded-lg"><X className="h-4 w-4 text-[#3E4A34]/50" /></button></div>
            <div className="p-6 space-y-4">
              {[["Title", "title"], ["Subtitle", "subtitle"], ["Promo Code", "code"], ["Badge Text", "badge"]].map(([label, key]) => (
                <div key={key}><label className="block text-xs tracking-wider uppercase text-[#3E4A34]/50 mb-2">{label}</label><input type="text" value={(form as any)[key]} onChange={e => setForm(prev => ({ ...prev, [key]: e.target.value }))} className="w-full px-4 py-3 bg-[#F4F6F1] border border-[#DDE5D3] rounded-xl text-sm text-[#3E4A34] outline-none focus:border-[#7A8F63] transition-colors" /></div>
              ))}
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-xs tracking-wider uppercase text-[#3E4A34]/50 mb-2">Discount</label><input type="number" value={form.discount} onChange={e => setForm(prev => ({ ...prev, discount: +e.target.value }))} className="w-full px-4 py-3 bg-[#F4F6F1] border border-[#DDE5D3] rounded-xl text-sm text-[#3E4A34] outline-none focus:border-[#7A8F63] transition-colors" /></div>
                <div><label className="block text-xs tracking-wider uppercase text-[#3E4A34]/50 mb-2">Type</label><select value={form.type} onChange={e => setForm(prev => ({ ...prev, type: e.target.value as any }))} className="w-full px-4 py-3 bg-[#F4F6F1] border border-[#DDE5D3] rounded-xl text-sm text-[#3E4A34] outline-none focus:border-[#7A8F63] transition-colors"><option value="percentage">Percentage (%)</option><option value="fixed">Fixed (₹)</option></select></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-xs tracking-wider uppercase text-[#3E4A34]/50 mb-2">Min Order (₹)</label><input type="number" value={form.minOrderAmount} onChange={e => setForm(prev => ({ ...prev, minOrderAmount: +e.target.value }))} className="w-full px-4 py-3 bg-[#F4F6F1] border border-[#DDE5D3] rounded-xl text-sm text-[#3E4A34] outline-none focus:border-[#7A8F63] transition-colors" /></div>
                <div><label className="block text-xs tracking-wider uppercase text-[#3E4A34]/50 mb-2">Display Order</label><input type="number" value={form.order} onChange={e => setForm(prev => ({ ...prev, order: +e.target.value }))} className="w-full px-4 py-3 bg-[#F4F6F1] border border-[#DDE5D3] rounded-xl text-sm text-[#3E4A34] outline-none focus:border-[#7A8F63] transition-colors" /></div>
              </div>
              <div><label className="block text-xs tracking-wider uppercase text-[#3E4A34]/50 mb-2">Image (Optional)</label><input type="file" accept="image/*" onChange={e => setImageFile(e.target.files?.[0] || null)} className="text-sm text-[#3E4A34]/50 mb-2" /><input type="text" value={form.image} onChange={e => setForm(prev => ({ ...prev, image: e.target.value }))} placeholder="Or paste image URL" className="w-full px-4 py-3 bg-[#F4F6F1] border border-[#DDE5D3] rounded-xl text-sm text-[#3E4A34] outline-none focus:border-[#7A8F63] transition-colors" /></div>
              <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.active} onChange={e => setForm(prev => ({ ...prev, active: e.target.checked }))} className="accent-[#7A8F63]" /><span className="text-sm text-[#3E4A34]">Active</span></label>
            </div>
            <div className="flex gap-3 p-6 border-t border-[#DDE5D3]">
              <button onClick={() => setModalOpen(false)} className="flex-1 py-3 border border-[#DDE5D3] text-[#3E4A34]/60 rounded-xl text-sm">Cancel</button>
              <button onClick={save} disabled={saving} className="flex-1 py-3 bg-[#7A8F63] text-white rounded-xl text-sm font-medium hover:bg-[#A86F5C] transition-colors flex items-center justify-center gap-2 disabled:opacity-60">{saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Check className="h-4 w-4" /> {editId ? "Save" : "Add"}</>}</button>
            </div>
          </motion.div>
        </motion.div>
      )}</AnimatePresence>

      <AnimatePresence>{deleteId && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-8 text-center">
            <div className="h-14 w-14 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4"><Trash2 className="h-6 w-6 text-red-500" /></div>
            <h3 className="font-serif text-xl text-[#3E4A34] mb-2">Delete Offer</h3><p className="text-sm text-[#3E4A34]/50 mb-6">This action cannot be undone.</p>
            <div className="flex gap-3"><button onClick={() => setDeleteId(null)} className="flex-1 py-3 border border-[#DDE5D3] rounded-xl text-sm text-[#3E4A34]/60">Cancel</button><button onClick={() => remove(deleteId!)} className="flex-1 py-3 bg-red-500 text-white rounded-xl text-sm font-medium hover:bg-red-600 transition-colors">Delete</button></div>
          </motion.div>
        </motion.div>
      )}</AnimatePresence>
    </div>
  );
}
