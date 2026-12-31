export function money(minor: number, currency: string): string {
  const amount = minor / 100;
  const digits = Number.isInteger(amount) ? 0 : 2;
  const text = amount.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return `${currency === "LKR" ? "Rs" : currency} ${text}`;
}

/** "45.5" -> 4550. Rounded, because 19.99 * 100 is not exactly 1999. */
export const toMinor = (text: string) => Math.round(Number(text || 0) * 100);
export const toMajor = (minor: number) => (minor ? String(minor / 100) : "");

/** Trip dates are plain calendar days, so they are formatted in UTC to never shift by one. */
export const day = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(
    new Date(`${iso.slice(0, 10)}T00:00:00Z`),
  );

export const moment = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Colombo" }).format(
    new Date(/Z|[+-]\d\d:\d\d$/.test(iso) ? iso : `${iso}Z`),
  );

export function time(slot: string): string {
  const [h, m] = slot.split(":").map(Number);
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "am" : "pm"}`;
}

export const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Colombo" }).format(new Date());

export const monthName = (month: string, style: "long" | "short" = "long") =>
  new Intl.DateTimeFormat("en-GB", { month: style, ...(style === "long" ? { year: "numeric" } : {}), timeZone: "UTC" }).format(
    new Date(`${month}-01T00:00:00Z`),
  );

export function shiftMonth(month: string, by: number): string {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + by, 1)).toISOString().slice(0, 7);
}

export const people = (g: { adults: number; children: number }) =>
  `${g.adults} ${g.adults === 1 ? "adult" : "adults"}${g.children ? `, ${g.children} ${g.children === 1 ? "child" : "children"}` : ""}`;

export const whatsapp = (number: string, text: string) =>
  `https://wa.me/${number.replace(/\D/g, "").replace(/^0/, "94")}?text=${encodeURIComponent(text)}`;
