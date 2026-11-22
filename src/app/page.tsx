"use client";
import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import { adminApi, type ReportSummary, type AdminBooking } from "@/lib/api";
import {
  Calendar,
  CheckCircle,
  Clock,
  TrendingUp,
  RefreshCw,
  LayoutTemplate,
  Package,
  Image as ImageIcon,
  Phone,
  XCircle,
  Loader2,
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import toast from "react-hot-toast";

export default function DashboardHomePage() {
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [pending, setPending] = useState<AdminBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [rep, pend] = await Promise.all([
        adminApi.reports.summary(),
        adminApi.bookings.list({ status: "PENDING_APPROVAL", page_size: "5" }),
      ]);
      setSummary(rep);
      setPending(pend.items);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not load dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleConfirm = async (id: string) => {
    setBusyId(id);
    try {
      await adminApi.bookings.confirm(id);
      toast.success("Booking confirmed!");
      await load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (id: string) => {
    const reason = window.prompt("Reason for rejecting this booking (optional):") ?? "";
    setBusyId(id);
    try {
      await adminApi.bookings.reject(id, reason);
      toast.success("Booking rejected");
      await load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-cream">Dashboard</h1>
            <p className="text-cream/55 text-xs md:text-sm">
              Quick overview of your bookings & landing page
            </p>
          </div>
          <button onClick={load} className="btn-secondary text-xs px-3.5">
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>

        {/* Quick Actions for Mobile */}
        <div className="grid grid-cols-3 gap-2.5">
          <Link
            href="/content"
            className="glass-card p-3.5 flex flex-col items-center text-center gap-1.5 hover:border-sun-yellow/40 transition-colors"
          >
            <LayoutTemplate className="w-5 h-5 text-sun-yellow" />
            <span className="text-xs font-semibold text-cream">Edit Landing</span>
          </Link>
          <Link
            href="/packages"
            className="glass-card p-3.5 flex flex-col items-center text-center gap-1.5 hover:border-sun-yellow/40 transition-colors"
          >
            <Package className="w-5 h-5 text-leaf-green" />
            <span className="text-xs font-semibold text-cream">Packages</span>
          </Link>
          <Link
            href="/media"
            className="glass-card p-3.5 flex flex-col items-center text-center gap-1.5 hover:border-sun-yellow/40 transition-colors"
          >
            <ImageIcon className="w-5 h-5 text-sun-yellow" />
            <span className="text-xs font-semibold text-cream">Add Photos</span>
          </Link>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              label: "Pending Approval",
              value: summary?.pending_bookings ?? 0,
              icon: Clock,
              accent: "text-sun-yellow",
            },
            {
              label: "Today's Trips",
              value: summary?.bookings_today ?? 0,
              icon: Calendar,
              accent: "text-leaf-green",
            },
            {
              label: "Confirmed Total",
              value: summary?.confirmed_bookings ?? 0,
              icon: CheckCircle,
              accent: "text-leaf-green",
            },
            {
              label: "Revenue (LKR)",
              value: summary
                ? `${Math.round(summary.total_revenue / 100).toLocaleString()}`
                : "0",
              icon: TrendingUp,
              accent: "text-sun-yellow",
            },
          ].map(({ label, value, icon: Icon, accent }) => (
            <div key={label} className="glass-card p-4 space-y-1.5">
              <Icon className={`w-5 h-5 ${accent}`} />
              <div className="font-display text-xl md:text-2xl font-bold text-cream">
                {loading ? "—" : value}
              </div>
              <div className="text-xs text-cream/50">{label}</div>
            </div>
          ))}
        </div>

        {/* Pending Approvals – One-tap actions */}
        <section className="glass-card p-4 md:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-cream">Needs Your Approval</h2>
            <Link href="/bookings" className="text-xs text-sun-yellow font-semibold">
              All Bookings →
            </Link>
          </div>
          {loading ? (
            <div className="py-8 flex justify-center">
              <Loader2 className="w-6 h-6 text-sun-yellow animate-spin" />
            </div>
          ) : pending.length === 0 ? (
            <p className="text-sm text-cream/45 py-4 text-center">
              All caught up! No bookings waiting for approval.
            </p>
          ) : (
            <div className="space-y-3">
              {pending.map((b) => (
                <div
                  key={b.id}
                  className="bg-charcoal border border-white/10 rounded-xl p-3.5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold text-cream text-sm">
                        {b.contact.name || "Guest"}
                      </div>
                      <div className="text-xs text-cream/55">
                        {b.package_title || "Rafting"} · {b.date} at {b.slot}
                      </div>
                      <div className="text-xs text-sun-yellow font-mono mt-0.5">{b.reference}</div>
                    </div>
                    {b.contact.phone && (
                      <a
                        href={`tel:${b.contact.phone}`}
                        className="p-2 rounded-lg bg-leaf-green/15 text-leaf-green"
                        aria-label="Call guest"
                      >
                        <Phone className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      disabled={busyId === b.id}
                      onClick={() => handleConfirm(b.id)}
                      className="btn-primary text-xs py-2"
                    >
                      <CheckCircle className="w-4 h-4" /> Confirm
                    </button>
                    <button
                      disabled={busyId === b.id}
                      onClick={() => handleReject(b.id)}
                      className="btn-danger text-xs py-2"
                    >
                      <XCircle className="w-4 h-4" /> Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Revenue Chart */}
        {summary && summary.revenue_by_month.length > 0 && (
          <section className="glass-card p-4 md:p-5">
            <h2 className="font-bold text-cream mb-4">Revenue (Last 6 Months)</h2>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.revenue_by_month}>
                  <XAxis dataKey="month" tick={{ fill: "#aaa", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#aaa", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      background: "#121212",
                      border: "1px solid rgba(255,255,255,0.12)",
                      borderRadius: "10px",
                      color: "#F8F4E9",
                    }}
                    formatter={(v: unknown) => [
                      `LKR ${Math.round(Number(v || 0) / 100).toLocaleString()}`,
                      "Revenue",
                    ]}
                  />
                  <Bar dataKey="amount" fill="#F4B400" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}
