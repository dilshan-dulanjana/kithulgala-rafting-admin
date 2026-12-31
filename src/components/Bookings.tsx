"use client";
import { MessageCircle, Phone } from "lucide-react";
import { useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { day, moment, money, people, time, toMajor, toMinor, whatsapp } from "@/lib/format";
import { api, message } from "@/lib/session";
import type { Booking } from "@/lib/types";
import { Field, Notice, Sheet, StatusTag, Tag, useConfirm } from "./ui";

const greeting = (b: Booking) =>
  b.status === "CONFIRMED"
    ? `Hello ${b.contact.name}, your trip at Kithulgala Rafting is confirmed: ${day(b.date)} at ${time(b.slot)}. Reference ${b.reference}.`
    : `Hello ${b.contact.name}, this is Kithulgala Rafting about your booking ${b.reference} for ${day(b.date)} at ${time(b.slot)}.`;

function PaymentForm({ booking: b, onDone, onBack }: { booking: Booking; onDone: (b: Booking) => void; onBack: () => void }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    try {
      const paid = await api<Booking>(`/admin/bookings/${b.id}/mark-paid`, {
        body: {
          payment_method: form.get("method"),
          paid_amount: toMinor(String(form.get("amount"))),
          payment_notes: form.get("notes"),
          mark_completed: form.get("completed") === "on",
        },
      });
      toast.success("Payment recorded");
      onDone(paid);
    } catch (e) {
      setError(message(e));
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <Field
        label={`Amount received (${b.price_snapshot.currency === "LKR" ? "Rs" : b.price_snapshot.currency})`}
        name="amount"
        inputMode="decimal"
        pattern="\d+(\.\d{1,2})?"
        title="An amount, like 9000 or 70.50"
        defaultValue={toMajor(b.price_snapshot.total)}
        required
      />
      <div>
        <label htmlFor="method" className="mb-1 block font-bold">
          Paid by
        </label>
        <select id="method" name="method" className="field">
          <option value="ON_SITE_CASH">Cash</option>
          <option value="ON_SITE_CARD">Card</option>
          <option value="BANK_TRANSFER">Bank transfer</option>
        </select>
      </div>
      <Field label="Note" name="notes" maxLength={300} hint="Only staff see this" />
      <label className="flex min-h-11 items-center gap-3 font-bold">
        <input type="checkbox" name="completed" className="size-6 accent-river" /> The trip is finished
      </label>
      {error && <Notice>{error}</Notice>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={busy} className="btn btn-main">
          Record payment
        </button>
        <button type="button" className="btn btn-line" onClick={onBack}>
          Go back
        </button>
      </div>
    </form>
  );
}

export function BookingSheet({ booking: b, onChange, onClose }: { booking: Booking; onChange: (b: Booking) => void; onClose: () => void }) {
  const confirm = useConfirm();
  const [paying, setPaying] = useState(false);
  const [busy, setBusy] = useState(false);

  async function act(action: string, done: string, body?: object) {
    setBusy(true);
    try {
      onChange(await api<Booking>(`/admin/bookings/${b.id}/${action}`, { method: "POST", body }));
      toast.success(done);
    } catch (e) {
      toast.error(message(e));
    } finally {
      setBusy(false);
    }
  }
  async function turnDown(action: "reject" | "cancel") {
    const decline = action === "reject";
    const reason = await confirm({
      title: decline ? "Decline this request?" : "Cancel this booking?",
      text: `${b.contact.name} will get an email.`,
      reason: "Reason, shown to the customer",
      action: decline ? "Decline request" : "Cancel booking",
      danger: true,
    });
    if (reason !== null) await act(action, decline ? "Request declined" : "Booking cancelled", { reason });
  }
  const { currency, total, lines, discount } = b.price_snapshot;
  const confirmed = b.status === "CONFIRMED";
  return (
    <Sheet title={b.contact.name} onClose={onClose}>
      {paying ? (
        <PaymentForm
          booking={b}
          onBack={() => setPaying(false)}
          onDone={(paid) => {
            setPaying(false);
            onChange(paid);
          }}
        />
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            <StatusTag status={b.status} />
            {b.payment_status === "PAID" && <Tag className="bg-river text-foam">Paid</Tag>}
            {b.payment_status === "PARTIAL" && <Tag className="bg-helmet">Part paid</Tag>}
          </div>
          <div>
            <p className="font-display text-3xl font-extrabold">
              {day(b.date)}, {time(b.slot)}
            </p>
            <p className="text-lg">{b.package_title}</p>
            <p className="text-moss">
              {people(b.guests)}, {b.guests.audience === "LOCAL" ? "Sri Lankan" : "visitor"} price
            </p>
          </div>
          {/* Empty once the customer has been deleted. */}
          {b.contact.phone && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <a href={`tel:${b.contact.phone}`} className="btn btn-line">
                  <Phone size={18} aria-hidden="true" /> Call
                </a>
                <a href={whatsapp(b.contact.phone, greeting(b))} target="_blank" rel="noreferrer" className="btn btn-line">
                  <MessageCircle size={18} aria-hidden="true" /> WhatsApp
                </a>
              </div>
              <p className="text-sm break-words text-moss">
                {b.contact.phone}, {b.contact.email}
              </p>
            </>
          )}
          {b.notes && <Notice kind="info">{b.notes}</Notice>}
          <dl className="space-y-1 border-y border-reed py-3">
            {lines.map((l) => (
              <div key={l.label} className="flex justify-between gap-3">
                <dt>
                  {l.label} × {l.qty}
                </dt>
                <dd>{money(l.amount, currency)}</dd>
              </div>
            ))}
            {discount > 0 && (
              <div className="flex justify-between gap-3">
                <dt>Code {b.promo_code}</dt>
                <dd>−{money(discount, currency)}</dd>
              </div>
            )}
            <div className="flex justify-between gap-3 text-lg font-bold">
              <dt>Total</dt>
              <dd>{money(total, currency)}</dd>
            </div>
            {b.paid_amount > 0 && (
              <div className="flex justify-between gap-3">
                <dt>Received</dt>
                <dd>{money(b.paid_amount, currency)}</dd>
              </div>
            )}
          </dl>
          {b.status_reason && <p>Reason: {b.status_reason}</p>}
          {b.payment_notes && <p>Payment note: {b.payment_notes}</p>}
          <div className="flex flex-wrap gap-2">
            {b.status === "PENDING_APPROVAL" && (
              <>
                <button type="button" disabled={busy} className="btn btn-main flex-1" onClick={() => act("confirm", "Booking confirmed")}>
                  Confirm booking
                </button>
                <button type="button" disabled={busy} className="btn btn-line" onClick={() => turnDown("reject")}>
                  Decline
                </button>
              </>
            )}
            {(confirmed || b.status === "COMPLETED") && b.payment_status !== "PAID" && (
              <button type="button" disabled={busy} className="btn btn-main flex-1" onClick={() => setPaying(true)}>
                Record payment
              </button>
            )}
            {confirmed && (
              <>
                <button type="button" disabled={busy} className="btn btn-line" onClick={() => act("complete", "Trip completed")}>
                  Trip finished
                </button>
                <button type="button" disabled={busy} className="btn btn-line" onClick={() => act("no-show", "Marked as no-show")}>
                  No-show
                </button>
                <button type="button" disabled={busy} className="btn text-vest hover:bg-reed" onClick={() => turnDown("cancel")}>
                  Cancel booking
                </button>
              </>
            )}
          </div>
          <p className="text-sm text-moss">
            {b.reference}, booked {moment(b.created_at)}
          </p>
        </div>
      )}
    </Sheet>
  );
}

export function BookingRow({ booking: b, onOpen }: { booking: Booking; onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} className="panel grid w-full grid-cols-[1fr_auto] gap-x-3 gap-y-1 text-left hover:bg-reed/40">
      <span className="font-bold">
        {day(b.date)}, {time(b.slot)}
      </span>
      <span className="text-right">
        <StatusTag status={b.status} />
      </span>
      <span className="min-w-0 truncate">{b.contact.name}</span>
      <span className="text-right font-bold">
        {money(b.price_snapshot.total, b.price_snapshot.currency)}
        {b.payment_status === "PAID" && <span className="font-normal text-river"> paid</span>}
      </span>
      <span className="col-span-2 truncate text-sm text-moss">
        {b.package_title}, {people(b.guests)}
      </span>
    </button>
  );
}
