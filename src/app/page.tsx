"use client";
import Link from "next/link";
import { useState } from "react";
import { BookingRow, BookingSheet } from "@/components/Bookings";
import { Loaded, Title } from "@/components/ui";
import { money, monthName, shiftMonth, today } from "@/lib/format";
import { useLoad } from "@/lib/session";
import type { Booking, Report } from "@/lib/types";

export default function TodayPage() {
  const thisMonth = today().slice(0, 7);
  const [month, setMonth] = useState(thisMonth);
  const [open, setOpen] = useState<Booking | null>(null);
  const report = useLoad<Report>(`/admin/reports/summary?month=${month}`);
  const r = report.data;
  const top = Math.max(1, ...(r?.revenue_by_month.map((m) => m.amount) ?? []));

  return (
    <>
      <Title>Today</Title>
      <Loaded {...report} />
      {r && (
        <div className="space-y-10">
          <div className="grid gap-2 sm:grid-cols-[2fr_1fr_1fr]">
            <Link href="/bookings" className={`p-5 ${r.pending_bookings ? "bg-helmet" : "bg-foam"}`}>
              <strong className="font-display text-5xl leading-none">{r.pending_bookings}</strong>
              <span className="block font-bold">{r.pending_bookings === 1 ? "request needs" : "requests need"} confirming</span>
            </Link>
            <p className="panel">
              <strong className="font-display text-4xl leading-none">{r.bookings_today}</strong>
              <span className="block">trips today</span>
            </p>
            <p className="panel">
              <strong className="font-display text-4xl leading-none">{r.new_customers_30d}</strong>
              <span className="block">new customers in 30 days</span>
            </p>
          </div>
          <section>
            <h2 className="mb-3">Next trips</h2>
            {r.upcoming.length === 0 && <p>No confirmed trips yet.</p>}
            <ul className="space-y-2">
              {r.upcoming.map((b) => (
                <li key={b.id}>
                  <BookingRow booking={b} onOpen={() => setOpen(b)} />
                </li>
              ))}
            </ul>
          </section>
          <section>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2>Money received</h2>
              <select aria-label="Month" className="field w-auto" value={month} onChange={(e) => setMonth(e.target.value)}>
                {Array.from({ length: 12 }, (_, i) => shiftMonth(thisMonth, -i)).map((m) => (
                  <option key={m} value={m}>
                    {monthName(m)}
                  </option>
                ))}
              </select>
            </div>
            <div className="panel">
              <p className="font-display text-5xl font-extrabold">{money(r.month_paid_revenue, "LKR")}</p>
              <p className="text-moss">
                {Object.entries(r.month_paid_by_currency)
                  .filter(([, a]) => a > 0)
                  .map(([c, a]) => money(a, c))
                  .join(" and ") || "Nothing recorded"}
                {r.month_paid_by_currency.USD ? `, at Rs ${r.usd_rate} to the dollar` : ""}
              </p>
              <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {(
                  [
                    ["Confirmed", r.month_confirmed_bookings],
                    ["Paid", r.month_paid_bookings],
                    ["Still to pay", r.month_unpaid_confirmed],
                    ["Need confirming", r.month_pending_bookings],
                  ] as const
                ).map(([label, n]) => (
                  <div key={label} className="flex flex-col-reverse">
                    <dt className="text-sm text-moss">{label}</dt>
                    <dd className="text-2xl font-bold">{n}</dd>
                  </div>
                ))}
              </dl>
              {r.revenue_by_month.length > 1 && (
                <ol className="mt-6 space-y-1.5" aria-label="Money received by month">
                  {r.revenue_by_month.map((m) => (
                    <li key={m.month} className="grid grid-cols-[3rem_1fr_auto] items-center gap-3">
                      <span>{monthName(m.month, "short")}</span>
                      <span className="h-5 bg-mist">
                        <span className="block h-full bg-river" style={{ width: `${(m.amount / top) * 100}%` }} />
                      </span>
                      <span className="text-right tabular-nums">{money(Math.round(m.amount / 100) * 100, "LKR")}</span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </section>
        </div>
      )}
      {open && (
        <BookingSheet
          booking={open}
          onClose={() => setOpen(null)}
          onChange={(b) => {
            setOpen(b);
            report.reload();
          }}
        />
      )}
    </>
  );
}
