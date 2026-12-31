"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { BookingRow, BookingSheet } from "@/components/Bookings";
import { Loaded, Title, useConfirm } from "@/components/ui";
import { day, monthName, shiftMonth, time, today } from "@/lib/format";
import { api, message, useLoad } from "@/lib/session";
import type { Booking, MonthCalendar } from "@/lib/types";

const LIVE = ["PENDING_APPROVAL", "CONFIRMED", "COMPLETED"];

export default function CalendarPage() {
  const confirm = useConfirm();
  const [date, setDate] = useState(today());
  const [month, setMonth] = useState(date.slice(0, 7));
  const [slot, setSlot] = useState("ALL");
  const [open, setOpen] = useState<Booking | null>(null);
  const calendar = useLoad<MonthCalendar>(`/admin/bookings/calendar?month=${month}`);
  // The public calendar already knows the departure times from Settings.
  const site = useLoad<{ time_slots: string[] }>(`/availability/calendar?month=${month}`);
  const c = calendar.data;
  const blanks = (new Date(`${month}-01T00:00:00Z`).getUTCDay() + 6) % 7;
  const bookings = c?.bookings_by_date[date] ?? [];
  const closed = c?.blocked_by_date[date] ?? [];
  const live = bookings.filter((b) => LIVE.includes(b.status)).length;

  async function close() {
    const reason = await confirm({
      title: slot === "ALL" ? `Close ${day(date)}?` : `Close ${time(slot)} on ${day(date)}?`,
      text: live ? `Customers cannot book it any more. The ${live} already booked that day stay as they are.` : "Customers cannot book it any more.",
      reason: "Reason, for staff",
      action: "Close it",
    });
    if (reason === null) return;
    await run(() => api("/admin/availability/blocked", { body: { date, slot, reason } }), "Closed");
  }
  async function run(work: () => Promise<unknown>, done: string) {
    try {
      await work();
      toast.success(done);
      calendar.reload();
    } catch (e) {
      toast.error(message(e));
    }
  }

  return (
    <>
      <Title>Calendar</Title>
      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div>
          <div className="flex items-center justify-between">
            <button type="button" aria-label="Previous month" className="icon-btn" onClick={() => setMonth(shiftMonth(month, -1))}>
              <ChevronLeft aria-hidden="true" />
            </button>
            <h2 aria-live="polite">{monthName(month)}</h2>
            <button type="button" aria-label="Next month" className="icon-btn" onClick={() => setMonth(shiftMonth(month, 1))}>
              <ChevronRight aria-hidden="true" />
            </button>
          </div>
          {!c && <Loaded {...calendar} />}
          {c && (
            <div className="grid grid-cols-7 gap-1 text-center">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((w) => (
                <span key={w} className="py-1 text-sm text-moss">
                  {w}
                </span>
              ))}
              {Array.from({ length: blanks }, (_, i) => (
                <span key={i} />
              ))}
              {Array.from({ length: c.days_in_month }, (_, i) => {
                const d = `${month}-${String(i + 1).padStart(2, "0")}`;
                const all = c.bookings_by_date[d] ?? [];
                const waiting = all.filter((b) => b.status === "PENDING_APPROVAL").length;
                const sure = all.filter((b) => b.status === "CONFIRMED" || b.status === "COMPLETED").length;
                const shut = c.blocked_by_date[d]?.some((b) => b.slot === "ALL");
                const facts = [waiting && `${waiting} to confirm`, sure && `${sure} confirmed`, shut && "closed"].filter(Boolean).join(", ");
                return (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={d === date}
                    aria-label={`${day(d)}${facts ? `, ${facts}` : ""}`}
                    onClick={() => setDate(d)}
                    className={`flex min-h-13 flex-col items-center justify-center rounded-md font-bold ${d === date ? "bg-ink text-foam" : shut ? "bg-reed text-moss line-through" : "bg-foam hover:bg-reed"}`}
                  >
                    {i + 1}
                    <span className="flex h-2 gap-1" aria-hidden="true">
                      {waiting > 0 && <span className="size-2 rounded-full bg-helmet ring-1 ring-ink" />}
                      {sure > 0 && <span className="size-2 rounded-full bg-river ring-1 ring-foam" />}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
          <p className="mt-3 flex flex-wrap gap-4 text-sm">
            <span className="flex items-center gap-2">
              <span className="size-3 rounded-full bg-helmet ring-1 ring-ink" aria-hidden="true" /> Needs confirming
            </span>
            <span className="flex items-center gap-2">
              <span className="size-3 rounded-full bg-river" aria-hidden="true" /> Confirmed
            </span>
          </p>
        </div>
        <section>
          <h2 className="mb-3">{day(date)}</h2>
          {bookings.length === 0 && <p>No bookings.</p>}
          <ul className="space-y-2">
            {bookings.map((b) => (
              <li key={b.id}>
                <BookingRow booking={b} onOpen={() => setOpen(b)} />
              </li>
            ))}
          </ul>
          {closed.map((b) => (
            <div key={b.id} className="mt-2 flex items-center justify-between gap-3 bg-reed p-3">
              <span>
                <strong>{b.slot === "ALL" ? "Closed all day" : `${time(b.slot)} closed`}</strong>
                {b.reason && `. ${b.reason}`}
              </span>
              <button
                type="button"
                className="btn btn-line"
                onClick={() => run(() => api(`/admin/availability/blocked/${b.id}`, { method: "DELETE" }), "Open again")}
              >
                Open again
              </button>
            </div>
          ))}
          {date >= today() && !closed.some((b) => b.slot === "ALL") && (
            <div className="mt-6 flex gap-2 border-t border-reed pt-4">
              <select aria-label="Time to close" className="field" value={slot} onChange={(e) => setSlot(e.target.value)}>
                <option value="ALL">All day</option>
                {site.data?.time_slots.map((s) => (
                  <option key={s} value={s}>
                    {time(s)}
                  </option>
                ))}
              </select>
              <button type="button" className="btn btn-line shrink-0" onClick={close}>
                Stop bookings
              </button>
            </div>
          )}
        </section>
      </div>
      {open && (
        <BookingSheet
          booking={open}
          onClose={() => setOpen(null)}
          onChange={(b) => {
            setOpen(b);
            calendar.reload();
          }}
        />
      )}
    </>
  );
}
