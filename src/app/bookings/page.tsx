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
  Banknote,
  Loader2,
  X,
} from "lucide-react";
import toast from "react-hot-toast";

type TabKey = "PENDING" | "CONFIRMED" | "PAID" | "ALL";

export default function BookingsPage() {
  const [tab, setTab] = useState<TabKey>("PENDING");
  const [items, setItems] = useState<AdminBooking[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Manual Paid modal state
  const [payingBooking, setPayingBooking] = useState<AdminBooking | null>(null);
  const [payMethod, setPayMethod] = useState("ON_SITE_CASH");
  const [payAmount, setPayAmount] = useState("");
  const [payNotes, setPayNotes] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = { q, page_size: "60" };
      if (tab === "PENDING") params.status = "PENDING_APPROVAL";
      if (tab === "CONFIRMED") {
        params.status = "CONFIRMED";
        params.payment_status = "UNPAID";
      }
      if (tab === "PAID") params.payment_status = "PAID";
      const res = await adminApi.bookings.list(params);
      setItems(res.items);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to load bookings");
    } finally {
      setLoading(false);
    }
  }, [tab, q]);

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

  const openPayModal = (b: AdminBooking) => {
    setPayingBooking(b);
    setPayMethod("ON_SITE_CASH");
    setPayAmount(String(Math.round((b.price_snapshot.total ?? 0) / 100)));
    setPayNotes("");
  };

  const submitPaid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingBooking) return;
    setBusyId(payingBooking.id);
    try {
      await adminApi.bookings.markPaid(payingBooking.id, {
        payment_method: payMethod,
        paid_amount: Math.round(Number(payAmount) * 100),
        payment_notes: payNotes,
        mark_completed: true,
      });
      toast.success("Moved to PAID section!");
      setPayingBooking(null);
      await load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to record payment");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <AppShell>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-cream">Bookings &amp; Paid</h1>
            <p className="text-cream/55 text-xs">
              Verify pending bookings, confirm to lock calendar, and mark paid after guest arrives.
            </p>
          </div>
          <button onClick={load} className="btn-secondary text-xs px-3">
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>

        {/* Section Tabs */}
        <div className="grid grid-cols-4 gap-1.5 bg-charcoal p-1 rounded-xl border border-white/10">
          {(
            [
              { k: "PENDING", label: "Pending" },
              { k: "CONFIRMED", label: "Confirmed" },
              { k: "PAID", label: "Paid" },
              { k: "ALL", label: "All" },
            ] as const
          ).map(({ k, label }) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={`py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                tab === k ? "bg-sun-yellow text-charcoal" : "text-cream/65"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-cream/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search reference, guest name, phone, email..."
            className="input-field pl-10 text-sm"
          />
        </div>

        {loading ? (
          <div className="py-16 flex justify-center">
            <Loader2 className="w-7 h-7 text-sun-yellow animate-spin" />
          </div>
        ) : items.length === 0 ? (
          <div className="glass-card p-10 text-center text-cream/45 text-sm">
            No bookings in this section.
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
                      <div className="text-xs text-cream/70">
                        {b.package_title || b.activities?.map((a) => a.name).join(", ") || "Booking"}
                      </div>
                      <div className="text-xs text-cream/55 mt-0.5">
                        {b.date} at {b.slot} · {b.guests.adults ?? 1}A
                        {b.guests.children ? ` + ${b.guests.children}C` : ""} ·{" "}
                        <strong className="text-sun-yellow">
                          {b.price_snapshot.currency ?? "LKR"}{" "}
                          {Math.round(
                            (b.paid_amount || b.price_snapshot.total || 0) / 100
                          ).toLocaleString()}
                        </strong>
                      </div>
                      {b.payment_status === "PAID" && (
                        <div className="text-[11px] text-leaf-green mt-1">
                          Paid via {b.payment_method} {b.paid_by ? `· recorded by ${b.paid_by}` : ""}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-cream">
                        {b.status.replace("_", " ")}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          b.payment_status === "PAID"
                            ? "bg-leaf-green/25 text-leaf-green"
                            : "bg-sun-yellow/15 text-sun-yellow"
                        }`}
                      >
                        {b.payment_status}
                      </span>
                    </div>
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

                  {/* Pending actions */}
                  {(b.status === "PENDING_APPROVAL" || b.status === "EMAIL_PENDING") && (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        disabled={busyId === b.id}
                        onClick={() =>
                          act(
                            b.id,
                            () => adminApi.bookings.confirm(b.id),
                            "Confirmed! Calendar slot is now booked."
                          )
                        }
                        className="btn-primary text-xs py-2"
                      >
                        <CheckCircle className="w-4 h-4" /> Confirm Booking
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

                  {/* Confirmed -> Mark Paid on arrival */}
                  {b.status === "CONFIRMED" && b.payment_status !== "PAID" && (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        disabled={busyId === b.id}
                        onClick={() => openPayModal(b)}
                        className="btn-primary text-xs py-2"
                      >
                        <Banknote className="w-4 h-4" /> Mark Paid (Guest Visited)
                      </button>
                      <button
                        disabled={busyId === b.id}
                        onClick={() =>
                          act(b.id, () => adminApi.bookings.cancel(b.id), "Booking cancelled & slot reopened")
                        }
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

        {/* Manual On-Site Payment Modal */}
        {payingBooking && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-end md:items-center justify-center p-2">
            <form
              onSubmit={submitPaid}
              className="bg-charcoal-800 border border-white/10 rounded-2xl w-full max-w-md p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-cream">Record Manual On-Site Payment</h2>
                <button type="button" onClick={() => setPayingBooking(null)}>
                  <X className="w-5 h-5 text-cream/60" />
                </button>
              </div>
              <div className="text-xs text-cream/65">
                Guest: <strong>{payingBooking.contact.name}</strong> ({payingBooking.reference})
              </div>
              <div className="space-y-1">
                <label className="text-xs text-cream/70">Payment Method</label>
                <select
                  className="input-field text-sm"
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value)}
                >
                  <option value="ON_SITE_CASH">Cash (On-Site)</option>
                  <option value="ON_SITE_CARD">Card Terminal (On-Site)</option>
                  <option value="BANK_TRANSFER">Bank Transfer</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-cream/70">
                  Amount Paid ({payingBooking.price_snapshot.currency ?? "LKR"})
                </label>
                <input
                  type="number"
                  required
                  className="input-field text-sm"
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-cream/70">Notes (optional)</label>
                <input
                  className="input-field text-sm"
                  placeholder="Receipt #, discount given, etc."
                  value={payNotes}
                  onChange={(e) => setPayNotes(e.target.value)}
                />
              </div>
              <button type="submit" disabled={busyId === payingBooking.id} className="btn-primary w-full text-sm">
                <Banknote className="w-4 h-4" /> Confirm &amp; Move to Paid Section
              </button>
            </form>
          </div>
        )}
      </div>
    </AppShell>
  );
}
