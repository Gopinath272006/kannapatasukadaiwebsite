import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Edit2, Trash2, X, Check, Grid } from "lucide-react";
import { createCatalogItem, deleteCatalogItem, updateCatalogItem } from "@/lib/apiClient";
import { compressImageToBase64 } from "@/lib/imageCompression";
import useFirebaseCategories from "@/hooks/useFirebaseCategories";

export function CategoriesSection() {
  const { categories, loading } = useFirebaseCategories();
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", slug: "", image: "", displayOrder: 0 });
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const openAdd = () => { setForm({ name: "", slug: "", image: "", displayOrder: 0 }); setEditId(null); setImageFile(null); setModalOpen(true); };
  const openEdit = (c: any) => { setForm({ name: c.name, slug: c.slug || "", image: c.image || "", displayOrder: c.displayOrder || 0 }); setEditId(c.id); setImageFile(null); setModalOpen(true); };

  const save = async () => {
    if (!form.name) return; setSaving(true);
    try {
      let imageUrl = form.image;
      if (imageFile) {
        imageUrl = await compressImageToBase64(imageFile, 800, 800, 0.7);
      }
      const data: any = { name: form.name, slug: form.slug, image: imageUrl, displayOrder: Number(form.displayOrder) };
      if (editId) { await updateCatalogItem("categories", editId, data); } else { data.count = 0; await createCatalogItem("categories", data); }
      setModalOpen(false);
    } catch (err) { console.error("Failed to save category:", err); alert("Failed to save."); }
    setSaving(false);
  };

  const remove = async (id: string) => { try { await deleteCatalogItem("categories", id); } catch (err) { console.error(err); } setDeleteId(null); };
  if (loading) return <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="h-40 bg-[#DDE5D3] rounded-xl animate-pulse" />)}</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6"><div><h2 className="font-serif text-2xl text-[#3E4A34]">Categories</h2><p className="text-xs text-[#3E4A34]/50 mt-0.5">{categories.length} categories</p></div>
        <button onClick={openAdd} className="flex items-center gap-2 px-5 py-2.5 bg-[#7A8F63] text-white rounded-xl text-sm font-medium hover:bg-[#A86F5C] transition-all"><Plus className="h-4 w-4" /> Add Category</button></div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"><AnimatePresence>
        {categories.map((cat, i) => (
          <motion.div key={cat.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ delay: i * 0.07 }} className="bg-white border border-[#DDE5D3] rounded-2xl overflow-hidden group hover:shadow-md transition-shadow">
            <div className="aspect-video relative overflow-hidden">{cat.image ? <img src={cat.image} alt={cat.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" /> : <div className="w-full h-full bg-[#F4F6F1] flex items-center justify-center"><Grid className="h-8 w-8 text-[#DDE5D3]" /></div>}</div>
            <div className="p-5">
              <div className="flex items-start justify-between mb-4"><h3 className="font-serif text-lg text-[#3E4A34]">{cat.name}</h3><span className="text-[10px] tracking-wider uppercase text-[#3E4A34]/40 border border-[#DDE5D3] px-2 py-0.5 rounded-md">Order: {cat.displayOrder || 0}</span></div>
              <div className="flex gap-2">
                <button onClick={() => openEdit(cat)} className="flex-1 flex items-center justify-center gap-1.5 py-2 border border-[#DDE5D3] rounded-xl text-xs text-[#3E4A34]/60 hover:border-[#7A8F63] hover:text-[#7A8F63] transition-colors"><Edit2 className="h-3 w-3" /> Edit</button>
                <button onClick={() => setDeleteId(cat.id)} className="flex-1 flex items-center justify-center gap-1.5 py-2 border border-[#DDE5D3] rounded-xl text-xs text-[#3E4A34]/60 hover:border-red-300 hover:text-red-500 transition-colors"><Trash2 className="h-3 w-3" /> Delete</button>
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence></div>

      <AnimatePresence>{modalOpen && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }} className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-[#DDE5D3]"><h3 className="font-serif text-xl text-[#3E4A34]">{editId ? "Edit Category" : "Add Category"}</h3><button onClick={() => setModalOpen(false)} className="p-2 hover:bg-[#F4F6F1] rounded-lg transition-colors"><X className="h-4 w-4 text-[#3E4A34]/50" /></button></div>
            <div className="p-6 space-y-4">
              <div><label className="block text-xs tracking-wider uppercase text-[#3E4A34]/50 mb-2">Category Name</label><input type="text" value={form.name} onChange={e => setForm(prev => ({ ...prev, name: e.target.value, slug: prev.slug || e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-') }))} className="w-full px-4 py-3 bg-[#F4F6F1] border border-[#DDE5D3] rounded-xl text-sm text-[#3E4A34] outline-none focus:border-[#7A8F63] transition-colors" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-xs tracking-wider uppercase text-[#3E4A34]/50 mb-2">Slug</label><input type="text" value={form.slug} onChange={e => setForm(prev => ({ ...prev, slug: e.target.value }))} className="w-full px-4 py-3 bg-[#F4F6F1] border border-[#DDE5D3] rounded-xl text-sm text-[#3E4A34] outline-none focus:border-[#7A8F63] transition-colors" /></div>
                <div><label className="block text-xs tracking-wider uppercase text-[#3E4A34]/50 mb-2">Display Order</label><input type="number" value={form.displayOrder} onChange={e => setForm(prev => ({ ...prev, displayOrder: +e.target.value }))} className="w-full px-4 py-3 bg-[#F4F6F1] border border-[#DDE5D3] rounded-xl text-sm text-[#3E4A34] outline-none focus:border-[#7A8F63] transition-colors" /></div>
              </div>
              <div><label className="block text-xs tracking-wider uppercase text-[#3E4A34]/50 mb-2">Image</label><input type="file" accept="image/*" onChange={e => setImageFile(e.target.files?.[0] || null)} className="text-sm text-[#3E4A34]/50 mb-2" /><input type="text" value={form.image} onChange={e => setForm(prev => ({ ...prev, image: e.target.value }))} placeholder="Or paste image URL" className="w-full px-4 py-3 bg-[#F4F6F1] border border-[#DDE5D3] rounded-xl text-sm text-[#3E4A34] outline-none focus:border-[#7A8F63] transition-colors" /></div>
            </div>
            <div className="flex gap-3 p-6 border-t border-[#DDE5D3]">
              <button onClick={() => setModalOpen(false)} className="flex-1 py-3 border border-[#DDE5D3] text-[#3E4A34]/60 rounded-xl text-sm hover:border-[#7A8F63] transition-colors">Cancel</button>
              <button onClick={save} disabled={saving} className="flex-1 py-3 bg-[#7A8F63] text-white rounded-xl text-sm font-medium hover:bg-[#A86F5C] transition-colors flex items-center justify-center gap-2 disabled:opacity-60">{saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Check className="h-4 w-4" /> {editId ? "Save" : "Add"}</>}</button>
            </div>
          </motion.div>
        </motion.div>
      )}</AnimatePresence>

      <AnimatePresence>{deleteId && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-8 text-center">
            <div className="h-14 w-14 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4"><Trash2 className="h-6 w-6 text-red-500" /></div>
            <h3 className="font-serif text-xl text-[#3E4A34] mb-2">Delete Category</h3><p className="text-sm text-[#3E4A34]/50 mb-6">This action cannot be undone.</p>
            <div className="flex gap-3"><button onClick={() => setDeleteId(null)} className="flex-1 py-3 border border-[#DDE5D3] rounded-xl text-sm text-[#3E4A34]/60">Cancel</button><button onClick={() => remove(deleteId!)} className="flex-1 py-3 bg-red-500 text-white rounded-xl text-sm font-medium hover:bg-red-600 transition-colors">Delete</button></div>
          </motion.div>
        </motion.div>
      )}</AnimatePresence>
    </div>
  );
}
