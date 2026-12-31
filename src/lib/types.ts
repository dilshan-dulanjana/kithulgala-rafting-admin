export type Role = "SUPER_ADMIN" | "ADMIN" | "CONTENT_EDITOR" | "BOOKING_AGENT";

export interface Staff {
  id: string;
  name: string;
  email: string;
  role: Role;
  status?: "ACTIVE" | "SUSPENDED";
  mfa_enabled: boolean;
}

export type BookingStatus =
  | "PENDING_APPROVAL"
  | "CONFIRMED"
  | "COMPLETED"
  | "REJECTED"
  | "CANCELLED"
  | "NO_SHOW"
  | "EXPIRED";

export interface Booking {
  id: string;
  reference: string;
  package_title: string;
  date: string;
  slot: string;
  guests: { adults: number; children: number; audience: "LOCAL" | "FOREIGN" };
  contact: { name: string; email: string; phone: string };
  promo_code: string;
  price_snapshot: { lines: { label: string; qty: number; amount: number }[]; discount: number; total: number; currency: string };
  status: BookingStatus;
  status_reason: string;
  payment_status: "UNPAID" | "PARTIAL" | "PAID" | "REFUNDED";
  payment_method: string;
  paid_amount: number;
  payment_notes: string;
  notes: string;
  created_at: string;
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}

export interface MonthCalendar {
  month: string;
  days_in_month: number;
  bookings_by_date: Record<string, Booking[]>;
  blocked_by_date: Record<string, { id: string; slot: string; reason: string }[]>;
}

export interface Report {
  month: string;
  month_pending_bookings: number;
  month_confirmed_bookings: number;
  month_paid_bookings: number;
  month_unpaid_confirmed: number;
  month_paid_revenue: number;
  month_paid_by_currency: Record<string, number>;
  usd_rate: number;
  revenue_by_month: { month: string; amount: number }[];
  pending_bookings: number;
  bookings_today: number;
  new_customers_30d: number;
  upcoming: Booking[];
}

export interface Media {
  id: string;
  url: string;
  alt: string;
  caption: string;
  folder: string;
  order: number;
}

export interface SectionDoc {
  key: string;
  data: Record<string, unknown>;
  updated_at: string | null;
  updated_by: string;
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  actor_type: string;
  actor_name: string;
  action: string;
  resource_type: string;
  metadata: Record<string, unknown>;
}
