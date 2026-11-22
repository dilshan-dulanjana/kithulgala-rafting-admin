"use client";
import React, { useEffect, useState, useCallback } from "react";
import AppShell from "@/components/AppShell";
import { adminApi, type FaqItem } from "@/lib/api";
import { Plus, Trash2, Loader2, Save, X } from "lucide-react";
import toast from "react-hot-toast";

export default function FaqsPage() {
  const [items, setItems] = useState<FaqItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ question: "", answer: "", order: 0 });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await adminApi.faqs.list());
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to load FAQs");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    await adminApi.faqs.create({ ...form, is_active: true });
    toast.success("FAQ added!");
    setCreating(false);
    setForm({ question: "", answer: "", order: items.length });
    await load();
  };

  const remove = async (id: string) => {
    if (!window.confirm("Delete this FAQ?")) return;
    await adminApi.faqs.delete(id);
    toast.success("Deleted");
    await load();
  };

  return (
    <AppShell>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-cream">FAQs</h1>
            <p className="text-cream/55 text-xs">Common questions shown on your landing page</p>
          </div>
          <button onClick={() => setCreating(true)} className="btn-primary text-xs px-4">
            <Plus className="w-4 h-4" /> New FAQ
          </button>
        </div>

        {loading ? (
          <div className="py-16 flex justify-center"><Loader2 className="w-7 h-7 text-sun-yellow animate-spin" /></div>
        ) : items.length === 0 ? (
          <div className="glass-card p-10 text-center text-cream/45 text-sm">No FAQs yet.</div>
        ) : (
          <div className="space-y-3">
            {items.map((f) => (
              <div key={f.id} className="glass-card p-4 flex items-start justify-between gap-3">
                <div>
                  <div className="font-bold text-cream text-sm">{f.question}</div>
                  <div className="text-xs text-cream/60 mt-1">{f.answer}</div>
                </div>
                <button onClick={() => remove(f.id)} className="btn-danger p-2 min-h-0">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        {creating && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-end md:items-center justify-center p-2">
            <form onSubmit={create} className="bg-charcoal-800 border border-white/10 rounded-2xl w-full max-w-md p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-cream">New FAQ</h2>
                <button type="button" onClick={() => setCreating(false)}><X className="w-5 h-5 text-cream/60" /></button>
              </div>
              <input required placeholder="Question" className="input-field text-sm" value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} />
              <textarea required rows={4} placeholder="Answer (plain text)" className="input-field text-sm" value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} />
              <button type="submit" className="btn-primary w-full text-sm"><Save className="w-4 h-4" /> Save FAQ</button>
            </form>
          </div>
        )}
      </div>
    </AppShell>
  );
}
