import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, X, Check, GripVertical, Eye } from "lucide-react";
import { createCatalogItem, deleteCatalogItem, updateCatalogItem } from "@/lib/apiClient";
import useFirebaseAnnouncements from "@/hooks/useFirebaseAnnouncements";

export function AnnouncementsSection() {
  const { announcements, loading } = useFirebaseAnnouncements();
  const [text, setText] = useState("");
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);

  const add = async () => { if (!text.trim()) return; setSaving(true); try { await createCatalogItem("announcements", { text: text.trim().toUpperCase(), active: true, order: announcements.length }); setText(""); } catch (err) { console.error(err); } setSaving(false); };
  const toggle = async (id: string, active: boolean) => { try { await updateCatalogItem("announcements", id, { active }); } catch (err) { console.error(err); } };
  const remove = async (id: string) => { try { await deleteCatalogItem("announcements", id); } catch (err) { console.error(err); } };

  const active = announcements.filter((a: any) => a.active);
  if (loading) return <div className="space-y-4">{[...Array(5)].map((_, i) => <div key={i} className="h-12 bg-[#DDE5D3] rounded-xl animate-pulse" />)}</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6"><div><h2 className="font-serif text-2xl text-[#3E4A34]">Announcements</h2><p className="text-xs text-[#3E4A34]/50 mt-0.5">Manage the scrolling banner on the homepage</p></div>
        <button onClick={() => setPreview(!preview)} className="flex items-center gap-2 px-4 py-2 border border-[#DDE5D3] text-[#3E4A34]/60 rounded-xl text-sm hover:border-[#7A8F63] hover:text-[#7A8F63] transition-all"><Eye className="h-4 w-4" /> Preview Banner</button></div>

      <AnimatePresence>{preview && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mb-6 overflow-hidden">
          <div className="bg-[#7A8F63] text-white text-xs py-3 rounded-xl overflow-hidden"><div className="flex whitespace-nowrap animate-marquee">{[...Array(2)].map((_, i) => <span key={i} className="flex items-center gap-8 pr-8">{active.map((a: any, j: number) => <span key={j} className="flex items-center gap-8"><span>{a.text}</span><span className="opacity-50">·</span></span>)}</span>)}</div></div>
          <p className="text-[10px] text-[#3E4A34]/40 mt-2 text-center">Preview of live announcement bar</p>
        </motion.div>
      )}</AnimatePresence>

      <div className="bg-white border border-[#DDE5D3] rounded-2xl p-5 mb-5">
        <label className="block text-xs tracking-wider uppercase text-[#3E4A34]/50 mb-3">Add New Announcement</label>
        <div className="flex gap-3">
          <input type="text" value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === "Enter" && add()} placeholder="e.g. FREE SHIPPING ON ALL ORDERS THIS WEEKEND" className="flex-1 px-4 py-3 bg-[#F4F6F1] border border-[#DDE5D3] rounded-xl text-sm text-[#3E4A34] placeholder-[#3E4A34]/30 outline-none focus:border-[#7A8F63] transition-colors uppercase" />
          <button onClick={add} disabled={saving} className="flex items-center gap-2 px-5 py-3 bg-[#7A8F63] text-white rounded-xl text-sm font-medium hover:bg-[#A86F5C] transition-all disabled:opacity-60"><Plus className="h-4 w-4" /> Add</button>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between px-1"><span className="text-xs tracking-wider uppercase text-[#3E4A34]/50">All Announcements</span><span className="text-xs text-[#3E4A34]/40">{active.length} active</span></div>
        <AnimatePresence>{announcements.map((ann: any, i: number) => (
          <motion.div key={ann.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ delay: i * 0.05 }} className={`bg-white border rounded-xl p-4 flex items-center gap-4 transition-all ${ann.active ? "border-[#DDE5D3]" : "border-[#DDE5D3] opacity-50"}`}>
            <GripVertical className="h-4 w-4 text-[#DDE5D3] cursor-grab flex-shrink-0" />
            <span className={`flex-1 text-sm font-medium tracking-wide ${ann.active ? "text-[#3E4A34]" : "text-[#3E4A34]/40 line-through"}`}>{ann.text}</span>
            <label className="relative inline-flex items-center cursor-pointer flex-shrink-0"><input type="checkbox" checked={ann.active} onChange={e => toggle(ann.id, e.target.checked)} className="sr-only" /><div className={`w-9 h-5 rounded-full transition-colors ${ann.active ? "bg-[#7A8F63]" : "bg-[#DDE5D3]"}`}><div className={`h-5 w-5 bg-white rounded-full shadow transition-transform ${ann.active ? "translate-x-4" : "translate-x-0"} border border-black/10`} /></div></label>
            <button onClick={() => remove(ann.id)} className="p-1.5 hover:bg-red-50 rounded-lg transition-colors text-[#3E4A34]/40 hover:text-red-500 flex-shrink-0"><X className="h-4 w-4" /></button>
          </motion.div>
        ))}</AnimatePresence>
      </div>
    </div>
  );
}
