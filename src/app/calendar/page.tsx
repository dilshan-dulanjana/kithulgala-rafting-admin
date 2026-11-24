"use client";
import React, { useEffect, useState, useCallback } from "react";
import AppShell from "@/components/AppShell";
import { adminApi, type AdminBooking, type AdminCalendarResponse } from "@/lib/api";
import {
  ChevronLeft,
  ChevronRight,
  Phone,
  MessageCircle,
  CheckCircle,
  Banknote,
  Ban,
  Unlock,
  Loader2,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function toMonthKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export default function AdminCalendarPage() {
  const [monthDate, setMonthDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [cal, setCal] = useState<AdminCalendarResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [busyId, setBusyId] = useState<string | null>(null);

  const monthKey = toMonthKey(monthDate);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setCal(await adminApi.bookings.calendar(monthKey));
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not load calendar");
    } finally {
      setLoading(false);
    }
  }, [monthKey]);

  useEffect(() => {
    load();
  }, [load]);

  const firstWeekday = new Date(
    monthDate.getFullYear(),
    monthDate.getMonth(),
    1
  ).getDay();
  const daysInMonth = cal?.days_in_month ?? new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0).getDate();

  const dayBookings: AdminBooking[] = cal?.bookings_by_date[selectedDate] ?? [];
  const dayBlocks = cal?.blocked_by_date[selectedDate] ?? [];

  const handleConfirm = async (b: AdminBooking) => {
    setBusyId(b.id);
    try {
      await adminApi.bookings.confirm(b.id);
      toast.success(`Confirmed ${b.reference}! Slot ${b.date} ${b.slot} is now marked Booked on the public calendar.`);
      await load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not confirm");
    } finally {
      setBusyId(null);
    }
  };

  const handleMarkPaid = async (b: AdminBooking) => {
    setBusyId(b.id);
    try {
      await adminApi.bookings.markPaid(b.id, {
        payment_method: "ON_SITE_CASH",
        mark_completed: true,
      });
      toast.success(`Marked ${b.reference} as PAID!`);
      await load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not mark paid");
    } finally {
      setBusyId(null);
    }
  };

  const handleBlockDay = async () => {
    const slot = window.prompt(
      `Enter time slot to block on ${selectedDate} (e.g. 08:00, 11:00, 14:00, 16:00) or ALL for the whole day:`,
      "ALL"
    );
    if (!slot) return;
    const reason = window.prompt("Reason (optional, e.g. Heavy Rain / Private Event):") ?? "";
    try {
      await adminApi.availability.block({ date: selectedDate, slot: slot.trim(), reason });
      toast.success(`Blocked ${selectedDate} (${slot})`);
      await load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to block slot");
    }
  };

  const handleUnblock = async (id: string) => {
    try {
      await adminApi.availability.unblock(id);
      toast.success("Slot reopened!");
      await load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to unblock");
    }
  };

  return (
    <AppShell>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-cream">Booking Calendar</h1>
            <p className="text-cream/55 text-xs">
              Confirming a booking automatically blocks that time slot on the public site.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={load} className="btn-secondary text-xs px-3">
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
            <button
              onClick={() =>
                setMonthDate(new Date(monthDate.getFullYear(), monthDate.getMonth() - 1, 1))
              }
              className="btn-secondary p-2.5 min-h-0"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm font-bold text-cream min-w-[115px] text-center">
              {monthDate.toLocaleDateString("en-US", { month: "short", year: "numeric" })}
            </span>
            <button
              onClick={() =>
                setMonthDate(new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 1))
              }
              className="btn-secondary p-2.5 min-h-0"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-4 text-xs text-cream/70">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-sun-yellow" /> Pending
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-leaf-green" /> Confirmed / Paid
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500" /> Blocked
          </span>
        </div>

        <div className="grid lg:grid-cols-12 gap-5 items-start">
          {/* Calendar Grid */}
          <div className="lg:col-span-7 glass-card p-4">
            {loading ? (
              <div className="py-16 flex justify-center">
                <Loader2 className="w-7 h-7 text-sun-yellow animate-spin" />
              </div>
            ) : (
              <div className="grid grid-cols-7 gap-1.5">
                {WEEKDAYS.map((w) => (
                  <div key={w} className="text-center text-[11px] font-bold text-cream/40 py-1">
                    {w}
                  </div>
                ))}
                {Array.from({ length: firstWeekday }).map((_, i) => (
                  <div key={`pad-${i}`} />
                ))}
                {Array.from({ length: daysInMonth }, (_, i) => {
                  const dNum = i + 1;
                  const dStr = `${monthKey}-${String(dNum).padStart(2, "0")}`;
                  const list = cal?.bookings_by_date[dStr] ?? [];
                  const blocks = cal?.blocked_by_date[dStr] ?? [];
                  const pendingCount = list.filter((b) => b.status === "PENDING_APPROVAL").length;
                  const confirmedCount = list.filter(
                    (b) => b.status === "CONFIRMED" || b.status === "COMPLETED"
                  ).length;
                  const isSel = selectedDate === dStr;

                  return (
                    <button
                      key={dStr}
                      onClick={() => setSelectedDate(dStr)}
                      className={`min-h-[60px] p-1.5 rounded-xl border flex flex-col items-center justify-between text-xs cursor-pointer transition-all ${
                        isSel
                          ? "border-sun-yellow bg-sun-yellow/15 text-sun-yellow font-bold"
                          : "border-white/10 bg-charcoal hover:border-white/25 text-cream"
                      }`}
                    >
                      <span>{dNum}</span>
                      <div className="flex flex-wrap justify-center gap-1">
                        {pendingCount > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-sun-yellow/25 text-sun-yellow text-[10px] font-bold">
                            {pendingCount}P
                          </span>
                        )}
                        {confirmedCount > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-leaf-green/25 text-leaf-green text-[10px] font-bold">
                            {confirmedCount}C
                          </span>
                        )}
                        {blocks.length > 0 && (
                          <span className="w-2 h-2 rounded-full bg-red-500 mt-0.5" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Selected Day Details Panel */}
          <div className="lg:col-span-5 glass-card p-4 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-bold text-cream text-base">{selectedDate}</h2>
                <p className="text-xs text-cream/50">{dayBookings.length} booking(s)</p>
              </div>
              <button onClick={handleBlockDay} className="btn-danger text-xs py-1.5 px-3 min-h-0">
                <Ban className="w-3.5 h-3.5" /> Block Slot
              </button>
            </div>

            {dayBlocks.length > 0 && (
              <div className="space-y-2">
                {dayBlocks.map((bl) => (
                  <div
                    key={bl.id}
                    className="flex items-center justify-between bg-red-500/10 border border-red-500/30 rounded-xl px-3 py-2 text-xs"
                  >
                    <span className="text-red-300">
                      Closed: <strong>{bl.slot}</strong> {bl.reason ? `(${bl.reason})` : ""}
                    </span>
                    <button
                      onClick={() => handleUnblock(bl.id)}
                      className="text-cream/80 hover:text-cream inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Unlock className="w-3.5 h-3.5" /> Reopen
                    </button>
                  </div>
                ))}
              </div>
            )}

            {dayBookings.length === 0 ? (
              <p className="text-center text-cream/45 text-sm py-8">
                No bookings on {selectedDate}.
              </p>
            ) : (
              <div className="space-y-3">
                {dayBookings.map((b) => {
                  const phone = b.contact.phone?.replace(/\D/g, "") ?? "";
                  return (
                    <div
                      key={b.id}
                      className="bg-charcoal border border-white/10 rounded-xl p-3.5 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-mono text-[11px] text-sun-yellow">
                            {b.slot} · {b.reference}
                          </div>
                          <div className="font-bold text-cream text-sm">
                            {b.contact.name || "Guest"}
                          </div>
                          <div className="text-xs text-cream/60">
                            {b.package_title ||
                              b.activities?.map((a) => a.name).join(", ") ||
                              "Activity"}
                          </div>
                          <div className="text-xs text-cream/50 mt-0.5">
                            {b.guests.adults ?? 1}A{b.guests.children ? ` + ${b.guests.children}C` : ""} ·{" "}
                            {b.price_snapshot.currency ?? "LKR"}{" "}
                            {Math.round((b.price_snapshot.total ?? 0) / 100).toLocaleString()}
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              b.status === "CONFIRMED" || b.status === "COMPLETED"
                                ? "bg-leaf-green/20 text-leaf-green"
                                : b.status === "PENDING_APPROVAL"
                                ? "bg-sun-yellow/20 text-sun-yellow"
                                : "bg-red-500/20 text-red-400"
                            }`}
                          >
                            {b.status.replace("_", " ")}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              b.payment_status === "PAID"
                                ? "bg-leaf-green/25 text-leaf-green"
                                : "bg-white/10 text-cream/60"
                            }`}
                          >
                            {b.payment_status}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {phone && (
                          <>
                            <a
                              href={`https://wa.me/${phone}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-secondary text-xs py-1.5 px-2.5 min-h-0 text-leaf-green"
                            >
                              <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                            </a>
                            <a
                              href={`tel:${b.contact.phone}`}
                              className="btn-secondary text-xs py-1.5 px-2.5 min-h-0"
                            >
                              <Phone className="w-3.5 h-3.5" /> Call
                            </a>
                          </>
                        )}
                        {b.status === "PENDING_APPROVAL" && (
                          <button
                            disabled={busyId === b.id}
                            onClick={() => handleConfirm(b)}
                            className="btn-primary text-xs py-1.5 px-3 min-h-0"
                          >
                            <CheckCircle className="w-3.5 h-3.5" /> Confirm
                          </button>
                        )}
                        {b.payment_status !== "PAID" &&
                          (b.status === "CONFIRMED" || b.status === "COMPLETED") && (
                            <button
                              disabled={busyId === b.id}
                              onClick={() => handleMarkPaid(b)}
                              className="btn-primary text-xs py-1.5 px-3 min-h-0"
                            >
                              <Banknote className="w-3.5 h-3.5" /> Mark Paid
                            </button>
                          )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
