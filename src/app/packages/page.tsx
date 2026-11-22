"use client";
import React, { useEffect, useState, useCallback } from "react";
import AppShell from "@/components/AppShell";
import ImagePicker from "@/components/ImagePicker";
import { adminApi, type PackageItem } from "@/lib/api";
import { Plus, Edit2, Trash2, Loader2, Save, X } from "lucide-react";
import toast from "react-hot-toast";

const EMPTY_PKG = {
  title: "",
  summary: "",
  duration_minutes: 120,
  difficulty: "MODERATE" as PackageItem["difficulty"],
  min_age: 12,
  capacity_per_slot: 20,
  slots_text: "08:00, 12:00, 15:00",
  local_adult: "4500",
  foreign_adult: "35",
  inclusions_text: "Safety gear\nCertified guide\nRefreshments",
  image_url: "",
  status: "PUBLISHED" as PackageItem["status"],
  order: 0,
};

export default function PackagesPage() {
  const [packages, setPackages] = useState<PackageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | "NEW" | null>(null);
  const [form, setForm] = useState(EMPTY_PKG);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setPackages(await adminApi.packages.list());
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to load packages");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openNew = () => {
    setForm(EMPTY_PKG);
    setEditingId("NEW");
  };

  const openEdit = (p: PackageItem) => {
    const local = p.pricing.find((t) => t.audience === "LOCAL" && t.age_group === "ADULT");
    const foreign = p.pricing.find((t) => t.audience === "FOREIGN" && t.age_group === "ADULT");
    setForm({
      title: p.title,
      summary: p.summary,
      duration_minutes: p.duration_minutes,
      difficulty: p.difficulty,
      min_age: p.min_age,
      capacity_per_slot: p.capacity_per_slot,
      slots_text: p.slots.join(", "),
      local_adult: local ? String(local.amount / 100) : "4500",
      foreign_adult: foreign ? String(foreign.amount / 100) : "35",
      inclusions_text: p.inclusions.join("\n"),
      image_url: p.images[0]?.url ?? "",
      status: p.status,
      order: p.order,
    });
    setEditingId(p.id);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Partial<PackageItem> = {
        title: form.title,
        summary: form.summary,
        duration_minutes: Number(form.duration_minutes),
        difficulty: form.difficulty,
        min_age: Number(form.min_age),
        capacity_per_slot: Number(form.capacity_per_slot),
        slots: form.slots_text.split(",").map((s) => s.trim()).filter(Boolean),
        pricing: [
          { audience: "LOCAL", age_group: "ADULT", currency: "LKR", amount: Math.round(Number(form.local_adult) * 100) },
          { audience: "FOREIGN", age_group: "ADULT", currency: "USD", amount: Math.round(Number(form.foreign_adult) * 100) },
        ],
        inclusions: form.inclusions_text.split("\n").map((s) => s.trim()).filter(Boolean),
        images: form.image_url ? [{ media_id: "", url: form.image_url, alt: form.title }] : [],
        status: form.status,
        order: Number(form.order),
      };
      if (editingId === "NEW") {
        await adminApi.packages.create(payload);
        toast.success("Package created!");
      } else if (editingId) {
        await adminApi.packages.update(editingId, payload);
        toast.success("Package updated!");
      }
      setEditingId(null);
      await load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (p: PackageItem) => {
    if (!window.confirm(`Delete "${p.title}"?`)) return;
    try {
      await adminApi.packages.delete(p.id);
      toast.success("Package deleted");
      await load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    }
  };

  return (
    <AppShell>
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="font-display text-2xl font-bold text-cream">Packages</h1>
            <p className="text-cream/55 text-xs">Add or edit rafting packages & pricing</p>
          </div>
          <button onClick={openNew} className="btn-primary text-xs px-4">
            <Plus className="w-4 h-4" /> New Package
          </button>
        </div>

        {loading ? (
          <div className="py-16 flex justify-center">
            <Loader2 className="w-7 h-7 text-sun-yellow animate-spin" />
          </div>
        ) : packages.length === 0 ? (
          <div className="glass-card p-10 text-center text-cream/45 text-sm">
            No packages yet. Tap &ldquo;New Package&rdquo; to create your first rafting package.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {packages.map((p) => (
              <div key={p.id} className="glass-card p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-cream">{p.title}</div>
                    <div className="text-xs text-cream/55 line-clamp-2">{p.summary}</div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      p.status === "PUBLISHED"
                        ? "bg-leaf-green/20 text-leaf-green"
                        : "bg-sun-yellow/20 text-sun-yellow"
                    }`}
                  >
                    {p.status}
                  </span>
                </div>
                <div className="text-xs text-cream/50">
                  {p.difficulty} · {p.duration_minutes}m · Max {p.capacity_per_slot} guests
                </div>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(p)} className="btn-secondary text-xs flex-1 py-2">
                    <Edit2 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button onClick={() => remove(p)} className="btn-danger text-xs py-2">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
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
                  {editingId === "NEW" ? "New Package" : "Edit Package"}
                </h2>
                <button type="button" onClick={() => setEditingId(null)} className="p-2 text-cream/60">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-4 overflow-y-auto space-y-3">
                <div>
                  <label className="text-xs text-cream/70">Package Title *</label>
                  <input required className="input-field text-sm" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs text-cream/70">Short Summary</label>
                  <textarea rows={2} className="input-field text-sm" value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs text-cream/70">Local Adult (LKR)</label>
                    <input type="number" className="input-field text-sm" value={form.local_adult} onChange={(e) => setForm({ ...form, local_adult: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-xs text-cream/70">Foreign Adult (USD)</label>
                    <input type="number" className="input-field text-sm" value={form.foreign_adult} onChange={(e) => setForm({ ...form, foreign_adult: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-xs text-cream/70">Difficulty</label>
                    <select className="input-field text-sm" value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value as PackageItem["difficulty"] })}>
                      {["EASY", "MODERATE", "HARD", "EXTREME"].map((d) => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-cream/70">Status</label>
                    <select className="input-field text-sm" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as PackageItem["status"] })}>
                      {["PUBLISHED", "DRAFT", "ARCHIVED"].map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-xs text-cream/70">Time Slots (comma separated)</label>
                  <input className="input-field text-sm" value={form.slots_text} onChange={(e) => setForm({ ...form, slots_text: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs text-cream/70">Inclusions (one per line)</label>
                  <textarea rows={3} className="input-field text-sm" value={form.inclusions_text} onChange={(e) => setForm({ ...form, inclusions_text: e.target.value })} />
                </div>
                <ImagePicker
                  label="Cover Photo"
                  value={form.image_url}
                  onChange={(url) => setForm({ ...form, image_url: url })}
                  folder="packages"
                />
              </div>
              <div className="p-4 border-t border-white/10 flex gap-2 justify-end">
                <button type="button" onClick={() => setEditingId(null)} className="btn-secondary text-sm">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary text-sm">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </AppShell>
  );
}
