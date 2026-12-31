"use client";
import { useEffect, useState } from "react";
import { BookingRow, BookingSheet } from "@/components/Bookings";
import { Loaded, statusName, Title } from "@/components/ui";
import { useLoad } from "@/lib/session";
import type { Booking, BookingStatus, Page } from "@/lib/types";

const FILTERS: (BookingStatus | "")[] = ["PENDING_APPROVAL", "CONFIRMED", "COMPLETED", "", "CANCELLED", "REJECTED", "NO_SHOW", "EXPIRED"];

export default function BookingsPage() {
  const [status, setStatus] = useState<BookingStatus | "">("PENDING_APPROVAL");
  const [text, setText] = useState("");
  const [q, setQ] = useState("");
  const [date, setDate] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<Booking | null>(null);
  useEffect(() => {
    const timer = setTimeout(() => {
      setQ(text);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [text]);

  const params = new URLSearchParams({ page: String(page) });
  // Searching looks through every booking, whatever filter was on.
  if (q) params.set("q", q);
  else if (status) params.set("status", status);
  if (date) {
    params.set("date_from", date);
    params.set("date_to", date);
  }
  const list = useLoad<Page<Booking>>(`/admin/bookings?${params}`);
  const pages = Math.ceil((list.data?.total ?? 0) / (list.data?.page_size ?? 25));

  return (
    <>
      <Title>Bookings</Title>
      <div className="mb-4 grid gap-2 sm:grid-cols-[1fr_12rem_12rem]">
        <input type="search" aria-label="Search bookings" placeholder="Name, phone or reference" className="field" value={text} onChange={(e) => setText(e.target.value)} />
        <select
          aria-label="Status"
          className="field"
          value={status}
          disabled={!!q}
          onChange={(e) => {
            setStatus(e.target.value as BookingStatus | "");
            setPage(1);
          }}
        >
          {FILTERS.map((s) => (
            <option key={s} value={s}>
              {s ? statusName(s) : "All bookings"}
            </option>
          ))}
        </select>
        <input
          type="date"
          aria-label="Trip date"
          className="field"
          value={date}
          onChange={(e) => {
            setDate(e.target.value);
            setPage(1);
          }}
        />
      </div>
      <Loaded {...list} />
      {list.data?.total === 0 && (
        <p className="py-6 text-lg">{!q && !date && status === "PENDING_APPROVAL" ? "Nothing is waiting for you." : "No bookings match."}</p>
      )}
      <ul className="space-y-2">
        {list.data?.items.map((b) => (
          <li key={b.id}>
            <BookingRow booking={b} onOpen={() => setOpen(b)} />
          </li>
        ))}
      </ul>
      {pages > 1 && (
        <div className="mt-6 flex items-center justify-between">
          <button type="button" className="btn btn-line" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Newer
          </button>
          <span>
            Page {page} of {pages}
          </span>
          <button type="button" className="btn btn-line" disabled={page >= pages} onClick={() => setPage(page + 1)}>
            Older
          </button>
        </div>
      )}
      {open && (
        <BookingSheet
          booking={open}
          onClose={() => setOpen(null)}
          onChange={(b) => {
            setOpen(b);
            list.reload();
          }}
        />
      )}
    </>
  );
}
