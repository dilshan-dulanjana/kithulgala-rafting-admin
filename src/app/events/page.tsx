"use client";
import React, { useEffect, useState, useCallback } from "react";
import AppShell from "@/components/AppShell";
import { adminApi, type EventItem } from "@/lib/api";
import { Plus, Trash2, Loader2, Save, X } from "lucide-react";
import toast from "react-hot-toast";

export default function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    start_date: new Date().toISOString().slice(0, 10),
    end_date: new Date().toISOString().slice(0, 10),
    discount_value: "15",
    promo_code: "",
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setEvents(await adminApi.events.list());
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to load events");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminApi.events.create({
        title: form.title,
        description: form.description,
        start_date: form.start_date,
        end_date: form.end_date,
        discount_type: "PERCENT",
        discount_value: Number(form.discount_value),
        promo_code: form.promo_code.toUpperCase(),
        show_on_home: true,
        status: "ACTIVE",
      });
      toast.success("Event created!");
      setCreating(false);
      await load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to create event");
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm("Delete this event?")) return;
    await adminApi.events.delete(id);
    toast.success("Deleted");
    await load();
  };

  return (
    <AppShell>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-cream">Events & Promos</h1>
            <p className="text-cream/55 text-xs">Seasonal offers shown on your landing page</p>
          </div>
          <button onClick={() => setCreating(true)} className="btn-primary text-xs px-4">
            <Plus className="w-4 h-4" /> New Event
          </button>
        </div>

        {loading ? (
          <div className="py-16 flex justify-center"><Loader2 className="w-7 h-7 text-sun-yellow animate-spin" /></div>
        ) : events.length === 0 ? (
          <div className="glass-card p-10 text-center text-cream/45 text-sm">No events yet.</div>
        ) : (
          <div className="space-y-3">
            {events.map((ev) => (
              <div key={ev.id} className="glass-card p-4 flex items-start justify-between gap-3">
                <div>
                  <div className="font-bold text-cream">{ev.title}</div>
                  <div className="text-xs text-cream/55 mt-0.5">{ev.description}</div>
                  <div className="text-xs text-sun-yellow mt-1">
                    {ev.discount_value}% OFF · Code: {ev.promo_code || "—"} · {ev.start_date} → {ev.end_date}
                  </div>
                </div>
                <button onClick={() => remove(ev.id)} className="btn-danger p-2 min-h-0">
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
                <h2 className="font-bold text-cream">New Event / Promo</h2>
                <button type="button" onClick={() => setCreating(false)}><X className="w-5 h-5 text-cream/60" /></button>
              </div>
              <input required placeholder="Event Title" className="input-field text-sm" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              <textarea rows={2} placeholder="Short description" className="input-field text-sm" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              <div className="grid grid-cols-2 gap-2">
                <input type="date" className="input-field text-sm" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} />
                <input type="date" className="input-field text-sm" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} />
                <input type="number" placeholder="Discount %" className="input-field text-sm" value={form.discount_value} onChange={(e) => setForm({ ...form, discount_value: e.target.value })} />
                <input placeholder="Promo Code" className="input-field text-sm" value={form.promo_code} onChange={(e) => setForm({ ...form, promo_code: e.target.value })} />
              </div>
              <button type="submit" className="btn-primary w-full text-sm"><Save className="w-4 h-4" /> Create Event</button>
            </form>
          </div>
        )}
      </div>
    </AppShell>
  );
}
