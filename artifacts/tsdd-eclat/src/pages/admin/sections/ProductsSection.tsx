import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Edit2, Trash2, Search, X, Check } from "lucide-react";
import { createCatalogItem, deleteCatalogItem, updateCatalogItem } from "@/lib/apiClient";
import { compressImageToBase64 } from "@/lib/imageCompression";
import useFirebaseProducts from "@/hooks/useFirebaseProducts";
import useFirebaseCategories from "@/hooks/useFirebaseCategories";
import useFirebaseBrands from "@/hooks/useFirebaseBrands";



interface ProductForm {
  name: string; originalPrice: number; price: number; category: string; brand: string;
  description: string; isNew: boolean; displayOrder: number;
  whatsInTheBox: string; variants: string[]; youtubeUrl: string; image: string; badge: string;
}
const empty: ProductForm = { name: "", originalPrice: 0, price: 0, category: "", brand: "", description: "", isNew: false, displayOrder: 0, whatsInTheBox: "", variants: ["Single"], youtubeUrl: "", image: "", badge: "" };

export function ProductsSection() {
  const { products, loading } = useFirebaseProducts();
  const { categories } = useFirebaseCategories();
  const { brands } = useFirebaseBrands();
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductForm>(empty);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || (p.brand || '').toLowerCase().includes(search.toLowerCase()));
  const openAdd = () => { setForm(empty); setEditId(null); setImageFile(null); setModalOpen(true); };
  const openEdit = (p: any) => {
    setForm({ name: p.name || '', originalPrice: p.originalPrice || 0, price: p.price || 0, category: p.category || '', brand: p.brand || '', description: p.description || '', isNew: p.isNew || false, displayOrder: p.displayOrder || 0, whatsInTheBox: Array.isArray(p.whatsInTheBox) ? p.whatsInTheBox.join(', ') : (p.whatsInTheBox || ''), variants: p.sizes || p.variants || ['Single'], youtubeUrl: p.youtubeUrl || '', image: p.image || (p.images?.[0]) || '', badge: p.badge || '' });
    setEditId(p.id); setImageFile(null); setModalOpen(true);
  };

  const save = async () => {
    if (!form.name || !form.price) return;
    setSaving(true);
    try {
      let imageUrl = form.image;
      if (imageFile) {
        imageUrl = await compressImageToBase64(imageFile, 900, 900, 0.72);
      }
      const data: any = { name: form.name, originalPrice: Number(form.originalPrice), price: Number(form.price), category: form.category, brand: form.brand, description: form.description, isNew: form.isNew, displayOrder: Number(form.displayOrder), whatsInTheBox: form.whatsInTheBox ? form.whatsInTheBox.split(',').map(s => s.trim()).filter(Boolean) : [], youtubeUrl: form.youtubeUrl, image: imageUrl, images: imageUrl ? [imageUrl] : [], sizes: form.variants, variants: form.variants, badge: form.badge || (form.isNew ? 'New' : '') };
      if (editId) { await updateCatalogItem("products", editId, data); }
      else { data.inStock = true; await createCatalogItem("products", data); }
      setModalOpen(false);
    } catch (err) { console.error('Failed to save product:', err); alert('Failed to save product.'); }
    setSaving(false);
  };

  const remove = async (id: string) => { try { await deleteCatalogItem("products", id); } catch (err) { console.error(err); } setDeleteId(null); };

  if (loading) return <div className="space-y-4">{[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-[#DDE5D3] rounded-xl animate-pulse" />)}</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div><h2 className="font-serif text-2xl text-[#3E4A34]">Products</h2><p className="text-xs text-[#3E4A34]/50 mt-0.5">{products.length} total products</p></div>
        <button onClick={openAdd} className="flex items-center gap-2 px-5 py-2.5 bg-[#7A8F63] text-white rounded-xl text-sm font-medium hover:bg-[#A86F5C] transition-all"><Plus className="h-4 w-4" /> Add Product</button>
      </div>
      <div className="relative mb-5">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#3E4A34]/40" />
        <input type="text" placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-11 pr-4 py-3 bg-white border border-[#DDE5D3] rounded-xl text-sm text-[#3E4A34] placeholder-[#3E4A34]/30 outline-none focus:border-[#7A8F63] transition-colors" />
      </div>
      <div className="bg-white border border-[#DDE5D3] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr className="border-b border-[#DDE5D3] bg-[#F4F6F1]">
              <th className="text-left px-5 py-3.5 text-[10px] tracking-widest uppercase text-[#3E4A34]/50">Product</th>
              <th className="text-left px-5 py-3.5 text-[10px] tracking-widest uppercase text-[#3E4A34]/50">Brand</th>
              <th className="text-left px-5 py-3.5 text-[10px] tracking-widest uppercase text-[#3E4A34]/50">Category</th>
              <th className="text-left px-5 py-3.5 text-[10px] tracking-widest uppercase text-[#3E4A34]/50">Price</th>
              <th className="text-left px-5 py-3.5 text-[10px] tracking-widest uppercase text-[#3E4A34]/50">Status</th>
              <th className="px-5 py-3.5" />
            </tr></thead>
            <tbody><AnimatePresence>
              {filtered.map((product, i) => (
                <motion.tr key={product.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ delay: i * 0.03 }} className="border-b border-[#DDE5D3] last:border-0 hover:bg-[#F4F6F1] transition-colors">
                  <td className="px-5 py-3.5"><div className="flex items-center gap-3"><div className="h-10 w-10 rounded-lg overflow-hidden bg-[#F4F6F1] flex-shrink-0">{product.image && <img src={product.image} alt={product.name} className="w-full h-full object-cover" />}</div><div><div className="text-sm font-medium text-[#3E4A34]">{product.name}</div>{product.isNew && <div className="text-[10px] text-[#7A8F63]">New Arrival</div>}</div></div></td>
                  <td className="px-5 py-3.5 text-sm text-[#3E4A34]/60">{product.brand}</td>
                  <td className="px-5 py-3.5 text-sm text-[#3E4A34]/60 capitalize">{product.category}</td>
                  <td className="px-5 py-3.5 text-sm font-medium text-[#3E4A34]">₹{Number(product.price).toFixed(2)}</td>
                  <td className="px-5 py-3.5">{product.badge && <span className="text-[10px] px-2 py-1 rounded-full bg-[#7A8F63]/10 text-[#7A8F63] font-medium">{product.badge}</span>}</td>
                  <td className="px-5 py-3.5"><div className="flex items-center gap-2 justify-end">
                    <button onClick={() => openEdit(product)} className="p-2 hover:bg-[#7A8F63]/10 rounded-lg transition-colors text-[#3E4A34]/50 hover:text-[#7A8F63]"><Edit2 className="h-4 w-4" /></button>
                    <button onClick={() => setDeleteId(product.id)} className="p-2 hover:bg-red-50 rounded-lg transition-colors text-[#3E4A34]/50 hover:text-red-500"><Trash2 className="h-4 w-4" /></button>
                  </div></td>
                </motion.tr>
              ))}
            </AnimatePresence></tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>{modalOpen && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }} className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-[#DDE5D3]"><h3 className="font-serif text-xl text-[#3E4A34]">{editId ? "Edit Product" : "Add New Product"}</h3><button onClick={() => setModalOpen(false)} className="p-2 hover:bg-[#F4F6F1] rounded-lg transition-colors"><X className="h-4 w-4 text-[#3E4A34]/50" /></button></div>
            <div className="p-6 grid grid-cols-2 gap-4">
              {[["Product Name", "name", "text"], ["Price (₹)", "price", "number"], ["Original Price (₹)", "originalPrice", "number"], ["YouTube URL", "youtubeUrl", "text"], ["Display Order", "displayOrder", "number"]].map(([label, key, type]) => (
                <div key={key} className={key === "name" ? "col-span-2" : ""}><label className="block text-xs tracking-wider uppercase text-[#3E4A34]/50 mb-2">{label}</label><input type={type} value={(form as any)[key]} onChange={e => setForm(prev => ({ ...prev, [key]: type === "number" ? +e.target.value : e.target.value }))} className="w-full px-4 py-3 bg-[#F4F6F1] border border-[#DDE5D3] rounded-xl text-sm text-[#3E4A34] outline-none focus:border-[#7A8F63] transition-colors" /></div>
              ))}
              <div className="col-span-2"><label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.isNew} onChange={e => setForm(prev => ({ ...prev, isNew: e.target.checked }))} className="accent-[#7A8F63]" /><span className="text-sm text-[#3E4A34]">Mark as New Product</span></label></div>
              <div className="col-span-2"><label className="block text-xs tracking-wider uppercase text-[#3E4A34]/50 mb-2">Image</label><div className="flex gap-3 items-center"><input type="file" accept="image/*" onChange={e => setImageFile(e.target.files?.[0] || null)} className="text-sm text-[#3E4A34]/50" />{form.image && <img src={form.image} alt="" className="h-10 w-10 rounded object-cover" />}</div><input type="text" value={form.image} onChange={e => setForm(prev => ({ ...prev, image: e.target.value }))} placeholder="Or paste image URL" className="w-full px-4 py-3 bg-[#F4F6F1] border border-[#DDE5D3] rounded-xl text-sm text-[#3E4A34] outline-none focus:border-[#7A8F63] transition-colors mt-2" /></div>
              <div className="col-span-2"><label className="block text-xs tracking-wider uppercase text-[#3E4A34]/50 mb-2">Description</label><textarea value={form.description} onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))} rows={3} className="w-full px-4 py-3 bg-[#F4F6F1] border border-[#DDE5D3] rounded-xl text-sm text-[#3E4A34] outline-none focus:border-[#7A8F63] transition-colors resize-none" /></div>
              <div><label className="block text-xs tracking-wider uppercase text-[#3E4A34]/50 mb-2">Category</label><select value={form.category} onChange={e => setForm(prev => ({ ...prev, category: e.target.value }))} className="w-full px-4 py-3 bg-[#F4F6F1] border border-[#DDE5D3] rounded-xl text-sm text-[#3E4A34] outline-none focus:border-[#7A8F63] transition-colors"><option value="">Select...</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
              <div><label className="block text-xs tracking-wider uppercase text-[#3E4A34]/50 mb-2">Brand</label><select value={form.brand} onChange={e => setForm(prev => ({ ...prev, brand: e.target.value }))} className="w-full px-4 py-3 bg-[#F4F6F1] border border-[#DDE5D3] rounded-xl text-sm text-[#3E4A34] outline-none focus:border-[#7A8F63] transition-colors"><option value="">Select...</option>{brands.map(b => <option key={b.id} value={b.name}>{b.name}</option>)}</select></div>
            </div>
            <div className="flex gap-3 p-6 border-t border-[#DDE5D3]">
              <button onClick={() => setModalOpen(false)} className="flex-1 py-3 border border-[#DDE5D3] text-[#3E4A34]/60 rounded-xl text-sm hover:border-[#7A8F63] transition-colors">Cancel</button>
              <button onClick={save} disabled={saving} className="flex-1 py-3 bg-[#7A8F63] text-white rounded-xl text-sm font-medium hover:bg-[#A86F5C] transition-colors flex items-center justify-center gap-2 disabled:opacity-60">{saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Check className="h-4 w-4" /> {editId ? "Save Changes" : "Add Product"}</>}</button>
            </div>
          </motion.div>
        </motion.div>
      )}</AnimatePresence>

      <AnimatePresence>{deleteId && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-8 text-center">
            <div className="h-14 w-14 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4"><Trash2 className="h-6 w-6 text-red-500" /></div>
            <h3 className="font-serif text-xl text-[#3E4A34] mb-2">Delete Product</h3>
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
