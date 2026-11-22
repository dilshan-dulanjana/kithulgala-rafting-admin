"use client";
import React, { useEffect, useState, useCallback } from "react";
import AppShell from "@/components/AppShell";
import { adminApi, type ReviewItem } from "@/lib/api";
import { Plus, Star, Trash2, Loader2, Save, X } from "lucide-react";
import toast from "react-hot-toast";

export default function ReviewsPage() {
  const [items, setItems] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ customer_name: "", country: "Sri Lanka", rating: 5, comment: "" });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await adminApi.reviews.list());
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to load reviews");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggleFeatured = async (r: ReviewItem) => {
    await adminApi.reviews.update(r.id, { is_featured: !r.is_featured });
    toast.success(r.is_featured ? "Removed from home page" : "Featured on home page!");
    await load();
  };

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    await adminApi.reviews.create({ ...form, is_featured: true, is_verified: true, source: "manual" });
    toast.success("Review added!");
    setCreating(false);
    setForm({ customer_name: "", country: "Sri Lanka", rating: 5, comment: "" });
    await load();
  };

  const remove = async (id: string) => {
    if (!window.confirm("Delete this review?")) return;
    await adminApi.reviews.delete(id);
    toast.success("Deleted");
    await load();
  };

  return (
    <AppShell>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-cream">Reviews</h1>
            <p className="text-cream/55 text-xs">Choose which guest stories appear on the landing page</p>
          </div>
          <button onClick={() => setCreating(true)} className="btn-primary text-xs px-4">
            <Plus className="w-4 h-4" /> Add Review
          </button>
        </div>

        {loading ? (
          <div className="py-16 flex justify-center"><Loader2 className="w-7 h-7 text-sun-yellow animate-spin" /></div>
        ) : items.length === 0 ? (
          <div className="glass-card p-10 text-center text-cream/45 text-sm">No reviews yet.</div>
        ) : (
          <div className="space-y-3">
            {items.map((r) => (
              <div key={r.id} className="glass-card p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-cream text-sm">{r.customer_name} · <span className="text-cream/50 font-normal">{r.country}</span></div>
                    <div className="flex gap-0.5 mt-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className={`w-3.5 h-3.5 ${s <= r.rating ? "text-sun-yellow fill-sun-yellow" : "text-cream/20"}`} />
                      ))}
                    </div>
                  </div>
                  <button onClick={() => remove(r.id)} className="btn-danger p-2 min-h-0">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-cream/75 italic">&ldquo;{r.comment}&rdquo;</p>
                <button
                  onClick={() => toggleFeatured(r)}
                  className={`text-xs font-semibold px-3 py-1.5 rounded-full cursor-pointer ${
                    r.is_featured
                      ? "bg-sun-yellow/20 text-sun-yellow border border-sun-yellow/40"
                      : "bg-white/5 text-cream/60 border border-white/10"
                  }`}
                >
                  {r.is_featured ? "★ Featured on Home" : "Feature on Home"}
                </button>
              </div>
            ))}
          </div>
        )}

        {creating && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-end md:items-center justify-center p-2">
            <form onSubmit={create} className="bg-charcoal-800 border border-white/10 rounded-2xl w-full max-w-md p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-cream">Add Guest Review</h2>
                <button type="button" onClick={() => setCreating(false)}><X className="w-5 h-5 text-cream/60" /></button>
              </div>
              <input required placeholder="Guest Name" className="input-field text-sm" value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} />
              <div className="grid grid-cols-2 gap-2">
                <input placeholder="Country" className="input-field text-sm" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
                <select className="input-field text-sm" value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}>
                  {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Stars</option>)}
                </select>
              </div>
              <textarea required rows={3} placeholder="Review comment" className="input-field text-sm" value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} />
              <button type="submit" className="btn-primary w-full text-sm"><Save className="w-4 h-4" /> Save Review</button>
            </form>
          </div>
        )}
      </div>
    </AppShell>
  );
}
