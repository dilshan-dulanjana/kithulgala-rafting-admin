"use client";
import React, { useEffect, useState, useCallback } from "react";
import AppShell from "@/components/AppShell";
import { adminApi, type AdminBooking } from "@/lib/api";
import {
  Search,
  RefreshCw,
  CheckCircle,
  XCircle,
  Phone,
  Mail,
  MessageCircle,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";

const STATUSES = ["", "PENDING_APPROVAL", "CONFIRMED", "EMAIL_PENDING", "COMPLETED", "CANCELLED", "REJECTED"];

export default function BookingsPage() {
  const [items, setItems] = useState<AdminBooking[]>([]);
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.bookings.list({ status, q, page_size: "50" });
      setItems(res.items);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to load bookings");
    } finally {
      setLoading(false);
    }
  }, [status, q]);

  useEffect(() => {
    load();
  }, [load]);

  const act = async (id: string, fn: () => Promise<unknown>, okMsg: string) => {
    setBusyId(id);
    try {
      await fn();
      toast.success(okMsg);
      await load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <AppShell>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-cream">Bookings</h1>
            <p className="text-cream/55 text-xs">Confirm, contact, or manage guest reservations</p>
          </div>
          <button onClick={load} className="btn-secondary text-xs px-3">
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-cream/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search reference, name, email, phone..."
            className="input-field pl-10 text-sm"
          />
        </div>

        {/* Status Chips */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {STATUSES.map((s) => (
            <button
              key={s || "ALL"}
              onClick={() => setStatus(s)}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer ${
                status === s
                  ? "bg-sun-yellow text-charcoal"
                  : "bg-white/5 text-cream/65 border border-white/10"
              }`}
            >
              {s ? s.replace("_", " ") : "All"}
            </button>
          ))}
        </div>

        {/* Cards (Mobile-first) */}
        {loading ? (
          <div className="py-16 flex justify-center">
            <Loader2 className="w-7 h-7 text-sun-yellow animate-spin" />
          </div>
        ) : items.length === 0 ? (
          <div className="glass-card p-10 text-center text-cream/45 text-sm">
            No bookings found.
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((b) => {
              const phone = b.contact.phone?.replace(/\D/g, "") ?? "";
              return (
                <div key={b.id} className="glass-card p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-mono text-xs text-sun-yellow">{b.reference}</div>
                      <div className="font-bold text-cream">{b.contact.name || "Guest"}</div>
                      <div className="text-xs text-cream/60">
                        {b.package_title || "Package"} · {b.date} ({b.slot})
                      </div>
                      <div className="text-xs text-cream/50 mt-0.5">
                        Guests: {b.guests.adults ?? 0}A {b.guests.children ? `+ ${b.guests.children}C` : ""} ·{" "}
                        {b.price_snapshot.currency ?? "LKR"}{" "}
                        {Math.round((b.price_snapshot.total ?? 0) / 100).toLocaleString()}
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/10 text-cream">
                      {b.status.replace("_", " ")}
                    </span>
                  </div>

                  {/* Contact buttons */}
                  <div className="flex flex-wrap gap-2">
                    {phone && (
                      <>
                        <a
                          href={`https://wa.me/${phone}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-secondary text-xs py-1.5 px-3 min-h-0 text-leaf-green"
                        >
                          <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                        </a>
                        <a
                          href={`tel:${b.contact.phone}`}
                          className="btn-secondary text-xs py-1.5 px-3 min-h-0"
                        >
                          <Phone className="w-3.5 h-3.5" /> Call
                        </a>
                      </>
                    )}
                    {b.contact.email && (
                      <a
                        href={`mailto:${b.contact.email}`}
                        className="btn-secondary text-xs py-1.5 px-3 min-h-0"
                      >
                        <Mail className="w-3.5 h-3.5" /> Email
                      </a>
                    )}
                  </div>

                  {/* Lifecycle action buttons */}
                  {(b.status === "PENDING_APPROVAL" || b.status === "EMAIL_PENDING") && (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        disabled={busyId === b.id}
                        onClick={() => act(b.id, () => adminApi.bookings.confirm(b.id), "Booking confirmed")}
                        className="btn-primary text-xs py-2"
                      >
                        <CheckCircle className="w-4 h-4" /> Confirm
                      </button>
                      <button
                        disabled={busyId === b.id}
                        onClick={() => {
                          const r = window.prompt("Reason (optional):") ?? "";
                          act(b.id, () => adminApi.bookings.reject(b.id, r), "Booking rejected");
                        }}
                        className="btn-danger text-xs py-2"
                      >
                        <XCircle className="w-4 h-4" /> Reject
                      </button>
                    </div>
                  )}

                  {b.status === "CONFIRMED" && (
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      <button
                        disabled={busyId === b.id}
                        onClick={() => act(b.id, () => adminApi.bookings.complete(b.id), "Marked completed")}
                        className="btn-primary text-xs py-2"
                      >
                        Complete
                      </button>
                      <button
                        disabled={busyId === b.id}
                        onClick={() => act(b.id, () => adminApi.bookings.noShow(b.id), "Marked no-show")}
                        className="btn-secondary text-xs py-2"
                      >
                        No-Show
                      </button>
                      <button
                        disabled={busyId === b.id}
                        onClick={() => act(b.id, () => adminApi.bookings.cancel(b.id), "Booking cancelled")}
                        className="btn-danger text-xs py-2"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
