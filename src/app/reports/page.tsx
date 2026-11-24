"use client";
import React, { useEffect, useState, useCallback } from "react";
import AppShell from "@/components/AppShell";
import { adminApi, type ReportSummary } from "@/lib/api";
import { CheckCircle, Banknote, Clock, TrendingUp, Loader2 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import toast from "react-hot-toast";

export default function ReportsPage() {
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setSummary(await adminApi.reports.summary(month));
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not load reports");
    } finally {
      setLoading(false);
    }
  }, [month]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-cream">Monthly Reports</h1>
            <p className="text-cream/55 text-xs">
              Track confirmed bookings, manual on-site payments, and monthly revenue
            </p>
          </div>
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="input-field w-44 text-sm"
          />
        </div>

        {loading || !summary ? (
          <div className="py-16 flex justify-center">
            <Loader2 className="w-7 h-7 text-sun-yellow animate-spin" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                {
                  label: `Confirmed (${month})`,
                  value: summary.month_confirmed_bookings ?? 0,
                  icon: CheckCircle,
                  cls: "text-leaf-green",
                },
                {
                  label: `Paid Bookings (${month})`,
                  value: summary.month_paid_bookings ?? 0,
                  icon: Banknote,
                  cls: "text-sun-yellow",
                },
                {
                  label: `Confirmed – Unpaid`,
                  value: summary.month_unpaid_confirmed ?? 0,
                  icon: Clock,
                  cls: "text-orange-400",
                },
                {
                  label: `Paid Revenue (${month})`,
                  value: `${Math.round((summary.month_paid_revenue ?? 0) / 100).toLocaleString()}`,
                  icon: TrendingUp,
                  cls: "text-leaf-green",
                },
              ].map(({ label, value, icon: Icon, cls }) => (
                <div key={label} className="glass-card p-4 space-y-1.5">
                  <Icon className={`w-5 h-5 ${cls}`} />
                  <div className="font-display text-xl md:text-2xl font-bold text-cream">
                    {value}
                  </div>
                  <div className="text-xs text-cream/50">{label}</div>
                </div>
              ))}
            </div>

            <div className="glass-card p-5">
              <h2 className="font-bold text-cream mb-4">6-Month Revenue Trend</h2>
              <div className="h-56">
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
                        `${Math.round(Number(v || 0) / 100).toLocaleString()}`,
                        "Revenue",
                      ]}
                    />
                    <Bar dataKey="amount" fill="#4C9A2A" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
