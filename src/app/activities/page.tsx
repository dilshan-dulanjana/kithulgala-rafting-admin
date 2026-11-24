"use client";
import React, { useEffect, useState, useCallback } from "react";
import AppShell from "@/components/AppShell";
import ImagePicker from "@/components/ImagePicker";
import { adminApi, type ActivityItem } from "@/lib/api";
import { Plus, Edit2, Trash2, Loader2, Save, X } from "lucide-react";
import toast from "react-hot-toast";

const EMPTY_FORM = {
  name: "",
  description: "",
  duration_minutes: 90,
  difficulty: "MODERATE",
  price_local: "4500",
  price_foreign: "35",
  image_url: "",
  is_active: true,
  order: 0,
};

export default function ActivitiesPage() {
  const [items, setItems] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | "NEW" | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await adminApi.activities.list());
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to load activities");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openNew = () => {
    setForm({ ...EMPTY_FORM, order: items.length });
    setEditingId("NEW");
  };

  const openEdit = (a: ActivityItem) => {
    setForm({
      name: a.name,
      description: a.description,
      duration_minutes: a.duration_minutes,
      difficulty: a.difficulty,
      price_local: String(a.price_local / 100),
      price_foreign: String(a.price_foreign / 100),
      image_url: a.images[0]?.url ?? "",
      is_active: a.is_active,
      order: a.order,
    });
    setEditingId(a.id);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Partial<ActivityItem> = {
        name: form.name,
        description: form.description,
        duration_minutes: Number(form.duration_minutes),
        difficulty: form.difficulty,
        price_local: Math.round(Number(form.price_local) * 100),
        price_foreign: Math.round(Number(form.price_foreign) * 100),
        images: form.image_url ? [{ media_id: "", url: form.image_url, alt: form.name }] : [],
        is_active: form.is_active,
        order: Number(form.order),
      };
      if (editingId === "NEW") {
        await adminApi.activities.create(payload);
        toast.success("Activity created! Now selectable on landing page.");
      } else if (editingId) {
        await adminApi.activities.update(editingId, payload);
        toast.success("Activity updated!");
      }
      setEditingId(null);
      await load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (a: ActivityItem) => {
    if (!window.confirm(`Delete "${a.name}"?`)) return;
    await adminApi.activities.delete(a.id);
    toast.success("Activity deleted");
    await load();
  };

  return (
    <AppShell>
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="font-display text-2xl font-bold text-cream">Activities</h1>
            <p className="text-cream/55 text-xs">
              Customers can select multiple activities together during checkout.
            </p>
          </div>
          <button onClick={openNew} className="btn-primary text-xs px-4">
            <Plus className="w-4 h-4" /> New Activity
          </button>
        </div>

        {loading ? (
          <div className="py-16 flex justify-center">
            <Loader2 className="w-7 h-7 text-sun-yellow animate-spin" />
          </div>
        ) : items.length === 0 ? (
          <div className="glass-card p-10 text-center text-cream/45 text-sm">
            No activities yet. Add activities like White Water Rafting, Canyoning, Confidence Jump, or Jungle Trekking!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {items.map((a) => (
              <div key={a.id} className="glass-card overflow-hidden flex flex-col">
                {a.images[0]?.url && (
                  <div className="h-36 bg-charcoal">
                    <img src={a.images[0].url} alt={a.name} className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-cream">{a.name}</h3>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          a.is_active
                            ? "bg-leaf-green/20 text-leaf-green"
                            : "bg-white/10 text-cream/45"
                        }`}
                      >
                        {a.is_active ? "Active" : "Hidden"}
                      </span>
                    </div>
                    <p className="text-xs text-cream/60 line-clamp-2 mt-1">{a.description}</p>
                    <div className="text-xs text-sun-yellow font-semibold mt-2">
                      Local: LKR {(a.price_local / 100).toLocaleString()} · Foreign: ${(a.price_foreign / 100).toLocaleString()}
                    </div>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button onClick={() => openEdit(a)} className="btn-secondary text-xs flex-1 py-2">
                      <Edit2 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button onClick={() => remove(a)} className="btn-danger text-xs py-2">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {editingId && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-end md:items-center justify-center p-2">
            <form
              onSubmit={save}
              className="bg-charcoal-800 border border-white/10 rounded-2xl w-full max-w-lg max-h-[90vh] flex flex-col"
            >
              <div className="flex items-center justify-between p-4 border-b border-white/10">
                <h2 className="font-bold text-cream">
                  {editingId === "NEW" ? "New Activity" : "Edit Activity"}
                </h2>
                <button type="button" onClick={() => setEditingId(null)}>
                  <X className="w-5 h-5 text-cream/60" />
                </button>
              </div>
              <div className="p-4 overflow-y-auto space-y-3">
                <div>
                  <label className="text-xs text-cream/70">Activity Name *</label>
                  <input required className="input-field text-sm" placeholder="e.g. White Water Rafting" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs text-cream/70">Description</label>
                  <textarea rows={3} className="input-field text-sm" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs text-cream/70">Local Price (LKR / person)</label>
                    <input type="number" required className="input-field text-sm" value={form.price_local} onChange={(e) => setForm({ ...form, price_local: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-xs text-cream/70">Foreign Price (USD / person)</label>
                    <input type="number" required className="input-field text-sm" value={form.price_foreign} onChange={(e) => setForm({ ...form, price_foreign: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-xs text-cream/70">Duration (minutes)</label>
                    <input type="number" className="input-field text-sm" value={form.duration_minutes} onChange={(e) => setForm({ ...form, duration_minutes: Number(e.target.value) })} />
                  </div>
                  <div>
                    <label className="text-xs text-cream/70">Difficulty</label>
                    <select className="input-field text-sm" value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}>
                      {["EASY", "MODERATE", "HARD", "EXTREME"].map((d) => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                </div>
                <label className="flex items-center gap-2 text-xs text-cream/80 pt-1">
                  <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
                  Show on public booking page
                </label>
                <ImagePicker
                  label="Activity Photo"
                  value={form.image_url}
                  onChange={(url) => setForm({ ...form, image_url: url })}
                  folder="packages"
                />
              </div>
              <div className="p-4 border-t border-white/10 flex justify-end gap-2">
                <button type="button" onClick={() => setEditingId(null)} className="btn-secondary text-sm">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary text-sm">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Activity
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </AppShell>
  );
}
