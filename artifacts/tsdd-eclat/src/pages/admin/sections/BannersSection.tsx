import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Edit2, Trash2, X, Check, Image as ImageIcon, Monitor, Smartphone } from "lucide-react";
import { createCatalogItem, deleteCatalogItem, updateCatalogItem } from "@/lib/apiClient";
import { compressImageToBase64 } from "@/lib/imageCompression";
import useFirebaseBanners from "@/hooks/useFirebaseBanners";
import type { Banner } from "@/lib/types";

export function BannersSection() {
  const { banners, loading } = useFirebaseBanners();
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ link: "", isActive: true, order: 1, desktopImageUrl: "", mobileImageUrl: "" });
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [desktopImageFile, setDesktopImageFile] = useState<File | null>(null);
  const [mobileImageFile, setMobileImageFile] = useState<File | null>(null);

  const openAdd = () => {
    setForm({ link: "", isActive: true, order: (banners.length || 0) + 1, desktopImageUrl: "", mobileImageUrl: "" });
    setEditId(null); setDesktopImageFile(null); setMobileImageFile(null); setModalOpen(true);
  };
  const openEdit = (b: Banner) => {
    setForm({ link: b.link || "", isActive: b.isActive, order: b.order || 1, desktopImageUrl: b.desktopImageUrl || "", mobileImageUrl: b.mobileImageUrl || "" });
    setEditId(b.id); setDesktopImageFile(null); setMobileImageFile(null); setModalOpen(true);
  };

  const save = async () => {
    if (!desktopImageFile && !form.desktopImageUrl) { alert("Please upload a Desktop Image."); return; }
    setSaving(true);
    try {
      let dUrl = form.desktopImageUrl;
      let mUrl = form.mobileImageUrl;

      // Simple direct upload pattern using Base64
      if (desktopImageFile) {
        dUrl = await compressImageToBase64(desktopImageFile, 1920, 1080, 0.75);
      }
      if (mobileImageFile) {
        mUrl = await compressImageToBase64(mobileImageFile, 800, 1000, 0.75);
      }
      
      // Fall back to desktop image if no mobile image
      if (!mUrl) mUrl = dUrl;

      const data: any = {
        link: form.link,
        isActive: form.isActive,
        order: Number(form.order),
        desktopImageUrl: dUrl,
        mobileImageUrl: mUrl,
      };

      if (editId) {
        await updateCatalogItem("banners", editId, data);
      } else {
        await createCatalogItem("banners", data);
      }
      setModalOpen(false);
    } catch (err: any) {
      console.error("Failed to save banner:", err);
      alert(`Failed to save banner: ${err?.message || "Unknown error"}`);
    }
    setSaving(false);
  };

  const remove = async (id: string) => {
    try { await deleteCatalogItem("banners", id); } catch (err) { console.error(err); }
    setDeleteId(null);
  };

  if (loading) return <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="h-40 bg-[#DDE5D3] rounded-xl animate-pulse" />)}</div>;

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-serif text-2xl text-[#3E4A34]">Main Banners</h2>
          <p className="text-xs text-[#3E4A34]/50 mt-0.5">{banners.length} banners</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 px-5 py-2.5 bg-[#7A8F63] text-white rounded-xl text-sm font-medium hover:bg-[#A86F5C] transition-all">
          <Plus className="h-4 w-4" /> Add Banner
        </button>
      </div>

      {/* Grid */}
      {banners.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-[#DDE5D3]">
          <ImageIcon className="w-10 h-10 mx-auto text-[#DDE5D3] mb-3" />
          <p className="text-[#3E4A34]/40 text-sm">No banners yet. Add your first banner.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <AnimatePresence>
            {banners.map((b, i) => (
              <motion.div key={b.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ delay: i * 0.07 }}
                className={`bg-white border border-[#DDE5D3] rounded-2xl overflow-hidden group hover:shadow-md transition-shadow ${!b.isActive ? "opacity-50" : ""}`}>
                <div className="aspect-[21/9] relative overflow-hidden">
                  {b.desktopImageUrl
                    ? <img src={b.desktopImageUrl} alt="Banner" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    : <div className="w-full h-full bg-[#F4F6F1] flex items-center justify-center"><Monitor className="h-8 w-8 text-[#DDE5D3]" /></div>
                  }
                  <div className="absolute top-2 left-2 flex gap-1.5">
                    <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${b.isActive ? "bg-[#7A8F63] text-white" : "bg-gray-200 text-gray-500"}`}>{b.isActive ? "Active" : "Hidden"}</span>
                    <span className="text-[10px] bg-black/50 text-white px-2 py-0.5 rounded-full">Order: {b.order}</span>
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 aspect-[9/16] bg-[#F4F6F1] rounded overflow-hidden border border-[#DDE5D3] flex-shrink-0">
                      {b.mobileImageUrl
                        ? <img src={b.mobileImageUrl} alt="Mobile" className="w-full h-full object-cover" />
                        : <div className="w-full h-full flex items-center justify-center"><Smartphone className="w-3 h-3 text-[#DDE5D3]" /></div>
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-[#3E4A34]/60 truncate">{b.link || "No link"}</p>
                      <p className="text-[10px] text-[#3E4A34]/40 mt-0.5">{b.mobileImageUrl && b.mobileImageUrl !== b.desktopImageUrl ? "Mobile optimized image set" : "Uses desktop image on mobile"}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(b)} className="flex-1 flex items-center justify-center gap-1.5 py-2 border border-[#DDE5D3] rounded-xl text-xs text-[#3E4A34]/60 hover:border-[#7A8F63] hover:text-[#7A8F63] transition-colors"><Edit2 className="h-3 w-3" /> Edit</button>
                    <button onClick={() => setDeleteId(b.id)} className="flex-1 flex items-center justify-center gap-1.5 py-2 border border-[#DDE5D3] rounded-xl text-xs text-[#3E4A34]/60 hover:border-red-300 hover:text-red-500 transition-colors"><Trash2 className="h-3 w-3" /> Delete</button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Add/Edit Modal */}
      <AnimatePresence>{modalOpen && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }} className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-[#DDE5D3]">
              <h3 className="font-serif text-xl text-[#3E4A34]">{editId ? "Edit Banner" : "Add Banner"}</h3>
              <button onClick={() => setModalOpen(false)} className="p-2 hover:bg-[#F4F6F1] rounded-lg transition-colors"><X className="h-4 w-4 text-[#3E4A34]/50" /></button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs tracking-wider uppercase text-[#3E4A34]/50 mb-2">
                  Desktop Image <span className="text-red-400">*</span>
                  <span className="normal-case tracking-normal text-[#3E4A34]/30 ml-1">(16:9 or 21:9 recommended)</span>
                </label>
                <input type="file" accept="image/*" onChange={e => setDesktopImageFile(e.target.files?.[0] || null)} className="text-sm text-[#3E4A34]/50 mb-2" />
                {(desktopImageFile || form.desktopImageUrl) && (
                  <img src={desktopImageFile ? URL.createObjectURL(desktopImageFile) : form.desktopImageUrl} alt="Desktop Preview" className="w-full aspect-[21/9] object-cover rounded-xl border border-[#DDE5D3] mt-2" />
                )}
                <input type="text" value={form.desktopImageUrl} onChange={e => setForm(prev => ({ ...prev, desktopImageUrl: e.target.value }))} placeholder="Or paste desktop image URL" className="w-full px-4 py-3 bg-[#F4F6F1] border border-[#DDE5D3] rounded-xl text-sm text-[#3E4A34] outline-none focus:border-[#7A8F63] transition-colors mt-2" />
              </div>

              <div>
                <label className="block text-xs tracking-wider uppercase text-[#3E4A34]/50 mb-2">
                  Mobile Image
                  <span className="normal-case tracking-normal text-[#3E4A34]/30 ml-1">(4:5 or 1:1 recommended — optional)</span>
                </label>
                <input type="file" accept="image/*" onChange={e => setMobileImageFile(e.target.files?.[0] || null)} className="text-sm text-[#3E4A34]/50 mb-2" />
                {(mobileImageFile || form.mobileImageUrl) && (
                  <img src={mobileImageFile ? URL.createObjectURL(mobileImageFile) : form.mobileImageUrl} alt="Mobile Preview" className="w-28 aspect-[4/5] object-cover rounded-xl border border-[#DDE5D3] mt-2" />
                )}
                <input type="text" value={form.mobileImageUrl} onChange={e => setForm(prev => ({ ...prev, mobileImageUrl: e.target.value }))} placeholder="Or paste mobile image URL" className="w-full px-4 py-3 bg-[#F4F6F1] border border-[#DDE5D3] rounded-xl text-sm text-[#3E4A34] outline-none focus:border-[#7A8F63] transition-colors mt-2" />
              </div>

              <div>
                <label className="block text-xs tracking-wider uppercase text-[#3E4A34]/50 mb-2">Link URL (optional)</label>
                <input type="text" value={form.link} onChange={e => setForm(prev => ({ ...prev, link: e.target.value }))} placeholder="/shop or /collections/crackers" className="w-full px-4 py-3 bg-[#F4F6F1] border border-[#DDE5D3] rounded-xl text-sm text-[#3E4A34] outline-none focus:border-[#7A8F63] transition-colors" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs tracking-wider uppercase text-[#3E4A34]/50 mb-2">Display Order</label>
                  <input type="number" min={1} value={form.order} onChange={e => setForm(prev => ({ ...prev, order: Number(e.target.value) }))} className="w-full px-4 py-3 bg-[#F4F6F1] border border-[#DDE5D3] rounded-xl text-sm text-[#3E4A34] outline-none focus:border-[#7A8F63] transition-colors" />
                </div>
                <div className="flex items-end pb-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.isActive} onChange={e => setForm(prev => ({ ...prev, isActive: e.target.checked }))} className="accent-[#7A8F63] w-4 h-4" />
                    <span className="text-sm text-[#3E4A34]">Active Banner</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex gap-3 p-6 border-t border-[#DDE5D3]">
              <button onClick={() => setModalOpen(false)} className="flex-1 py-3 border border-[#DDE5D3] text-[#3E4A34]/60 rounded-xl text-sm hover:border-[#7A8F63] transition-colors">Cancel</button>
              <button onClick={save} disabled={saving} className="flex-1 py-3 bg-[#7A8F63] text-white rounded-xl text-sm font-medium hover:bg-[#A86F5C] transition-colors flex items-center justify-center gap-2 disabled:opacity-60">
                {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Check className="h-4 w-4" /> {editId ? "Save Changes" : "Add Banner"}</>}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}</AnimatePresence>

      {/* Delete Modal */}
      <AnimatePresence>{deleteId && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-8 text-center">
            <div className="h-14 w-14 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4"><Trash2 className="h-6 w-6 text-red-500" /></div>
            <h3 className="font-serif text-xl text-[#3E4A34] mb-2">Delete Banner</h3>
            <p className="text-sm text-[#3E4A34]/50 mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 py-3 border border-[#DDE5D3] rounded-xl text-sm text-[#3E4A34]/60 hover:border-[#7A8F63] transition-colors">Cancel</button>
              <button onClick={() => remove(deleteId!)} className="flex-1 py-3 bg-red-500 text-white rounded-xl text-sm font-medium hover:bg-red-600 transition-colors">Delete</button>
            </div>
          </motion.div>
        </motion.div>
      )}</AnimatePresence>
    </div>
  );
}
