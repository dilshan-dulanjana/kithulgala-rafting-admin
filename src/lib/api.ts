/**
 * Kithulgala Rafting Admin – Typed API client matching docs/API_CONTRACT.md.
 * Keeps the access token in memory only and refreshes automatically using the HttpOnly cookie.
 */

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

let accessToken: string | null = null;
let onUnauthorizedCallback: (() => void) | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getAccessToken(): string | null {
  return accessToken;
}

export function setOnUnauthorized(cb: (() => void) | null) {
  onUnauthorizedCallback = cb;
}

export type UserRole =
  | "SUPER_ADMIN"
  | "ADMIN"
  | "CONTENT_EDITOR"
  | "BOOKING_AGENT";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status?: string;
  created_at?: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  user: AdminUser;
}

export interface PageSectionItem {
  key: string;
  data: Record<string, unknown>;
  updated_at: string | null;
  updated_by: string;
}

export interface PricingTier {
  audience: "LOCAL" | "FOREIGN";
  age_group: "ADULT" | "CHILD";
  currency: string;
  amount: number; // minor units (x100)
}

export interface ImageRef {
  media_id: string;
  url: string;
  alt: string;
}

export interface PackageItem {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description_html: string;
  duration_minutes: number;
  difficulty: "EASY" | "MODERATE" | "HARD" | "EXTREME";
  min_age: number;
  capacity_per_slot: number;
  slots: string[];
  pricing: PricingTier[];
  inclusions: string[];
  exclusions: string[];
  itinerary: string[];
  images: ImageRef[];
  youtube_urls: string[];
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  order: number;
  created_at: string;
  updated_at: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  order: number;
  is_active: boolean;
}

export interface ReviewItem {
  id: string;
  customer_name: string;
  country: string;
  rating: number;
  comment: string;
  package_id: string | null;
  is_featured: boolean;
  is_verified: boolean;
  source: string;
  created_at: string;
}

export interface PostItem {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content_html: string;
  cover_image: string;
  tags: string[];
  author: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface EventItem {
  id: string;
  title: string;
  slug: string;
  banner: string;
  description: string;
  start_date: string;
  end_date: string;
  discount_type: "PERCENT" | "FIXED";
  discount_value: number;
  promo_code: string;
  package_ids: string[];
  show_on_home: boolean;
  status: "ACTIVE" | "INACTIVE" | "ARCHIVED";
}

export interface MediaItem {
  id: string;
  url: string;
  alt: string;
  caption: string;
  folder: string;
  order: number;
  width: number;
  height: number;
  created_at: string;
}

export interface ActivityItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  images: ImageRef[];
  duration_minutes: number;
  difficulty: string;
  price_local: number;
  price_foreign: number;
  is_active: boolean;
  order: number;
}

export interface BlockedSlotItem {
  id: string;
  date: string;
  slot: string;
  reason: string;
  created_by: string;
}

export interface AdminCustomerItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  country: string;
  is_local: boolean;
  bookings_count: number;
  total_spent: number;
  created_at: string;
}

export interface AdminCalendarResponse {
  month: string;
  days_in_month: number;
  bookings_by_date: Record<string, AdminBooking[]>;
  blocked_by_date: Record<string, { id: string; slot: string; reason: string }[]>;
}

export interface AdminBooking {
  id: string;
  reference: string;
  package_id: string;
  package_title: string;
  activities?: { activity_id: string; name: string; quantity: number; subtotal: number; currency: string }[];
  date: string;
  slot: string;
  guests: { adults?: number; children?: number; audience?: string };
  contact: { name?: string; email?: string; phone?: string };
  notes?: string;
  price_snapshot: {
    lines?: { label: string; amount: number }[];
    subtotal?: number;
    discount?: number;
    total?: number;
    currency?: string;
  };
  status: string;
  email_verified: boolean;
  payment_status: string;
  payment_method?: string;
  paid_amount?: number;
  paid_at?: string | null;
  paid_by?: string;
  payment_notes?: string;
  created_at: string;
}

export interface SiteSettings {
  whatsapp_number: string;
  phone_number: string;
  email: string;
  address: string;
  google_maps_url: string;
  facebook_url: string;
  instagram_url: string;
  youtube_channel_url: string;
  tripadvisor_url: string;
  seo_title: string;
  seo_description: string;
  seo_keywords: string;
  default_currency: string;
  fx_rates: Record<string, number>;
  auto_approve_after_verify: boolean;
  updated_at?: string;
}

export interface ReportSummary {
  month?: string;
  month_confirmed_bookings?: number;
  month_pending_bookings?: number;
  month_paid_bookings?: number;
  month_unpaid_confirmed?: number;
  month_paid_revenue?: number;
  total_bookings: number;
  pending_bookings: number;
  confirmed_bookings: number;
  paid_bookings?: number;
  bookings_today: number;
  total_revenue: number;
  paid_revenue_total?: number;
  currency: string;
  new_customers_30d: number;
  bookings_by_status: Record<string, number>;
  revenue_by_month: { month: string; amount: number }[];
  upcoming: AdminBooking[];
}

async function tryRefresh(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/auth/refresh`, {
      method: "POST",
      credentials: "include",
    });
    if (!res.ok) return false;
    const data = (await res.json()) as LoginResponse;
    accessToken = data.access_token;
    return true;
  } catch {
    return false;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  retryOn401 = true
): Promise<T> {
  const isFormData = options.body instanceof FormData;
  const headers: Record<string, string> = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    ...((options.headers as Record<string, string>) ?? {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  if (res.status === 401 && retryOn401 && !path.startsWith("/auth/")) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      return apiFetch<T>(path, options, false);
    }
    accessToken = null;
    onUnauthorizedCallback?.();
    throw new Error("Session expired. Please sign in again.");
  }

  if (res.status === 204) {
    return undefined as T;
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const msg = body.detail || body.error || `Request failed (${res.status})`;
    throw new Error(typeof msg === "string" ? msg : JSON.stringify(msg));
  }

  return res.json() as Promise<T>;
}

export const adminApi = {
  auth: {
    login: (email: string, password: string) =>
      apiFetch<LoginResponse>(
        "/auth/login",
        { method: "POST", body: JSON.stringify({ email, password }) },
        false
      ),
    refresh: () =>
      apiFetch<LoginResponse>("/auth/refresh", { method: "POST" }, false),
    logout: () => apiFetch<void>("/auth/logout", { method: "POST" }, false),
    me: () => apiFetch<AdminUser>("/admin/me"),
  },
  sections: {
    list: () => apiFetch<PageSectionItem[]>("/admin/content/sections"),
    update: (key: string, data: Record<string, unknown>) =>
      apiFetch<PageSectionItem>(`/admin/content/sections/${key}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
  },
  packages: {
    list: () => apiFetch<PackageItem[]>("/admin/packages"),
    create: (data: Partial<PackageItem>) =>
      apiFetch<PackageItem>("/admin/packages", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: string, data: Partial<PackageItem>) =>
      apiFetch<PackageItem>(`/admin/packages/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    delete: (id: string) =>
      apiFetch<void>(`/admin/packages/${id}`, { method: "DELETE" }),
  },
  bookings: {
    list: (params: Record<string, string>) => {
      const qs = new URLSearchParams(
        Object.entries(params).filter(([, v]) => v !== "")
      ).toString();
      return apiFetch<{
        items: AdminBooking[];
        total: number;
        page: number;
        page_size: number;
      }>(`/admin/bookings${qs ? `?${qs}` : ""}`);
    },
    calendar: (month: string) =>
      apiFetch<AdminCalendarResponse>(`/admin/bookings/calendar?month=${month}`),
    confirm: (id: string) =>
      apiFetch<AdminBooking>(`/admin/bookings/${id}/confirm`, { method: "POST" }),
    markPaid: (
      id: string,
      data: {
        payment_method: string;
        paid_amount?: number;
        payment_notes?: string;
        mark_completed?: boolean;
      }
    ) =>
      apiFetch<AdminBooking>(`/admin/bookings/${id}/mark-paid`, {
        method: "POST",
        body: JSON.stringify(data),
      }),
    reject: (id: string, reason: string) =>
      apiFetch<AdminBooking>(`/admin/bookings/${id}/reject`, {
        method: "POST",
        body: JSON.stringify({ reason }),
      }),
    cancel: (id: string, reason = "") =>
      apiFetch<AdminBooking>(`/admin/bookings/${id}/cancel`, {
        method: "POST",
        body: JSON.stringify({ reason }),
      }),
    complete: (id: string) =>
      apiFetch<AdminBooking>(`/admin/bookings/${id}/complete`, { method: "POST" }),
    noShow: (id: string) =>
      apiFetch<AdminBooking>(`/admin/bookings/${id}/no-show`, { method: "POST" }),
  },
  faqs: {
    list: () => apiFetch<FaqItem[]>("/admin/content/faqs"),
    create: (data: Partial<FaqItem>) =>
      apiFetch<FaqItem>("/admin/content/faqs", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: string, data: Partial<FaqItem>) =>
      apiFetch<FaqItem>(`/admin/content/faqs/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    delete: (id: string) =>
      apiFetch<void>(`/admin/content/faqs/${id}`, { method: "DELETE" }),
  },
  reviews: {
    list: () => apiFetch<ReviewItem[]>("/admin/content/reviews"),
    create: (data: Partial<ReviewItem>) =>
      apiFetch<ReviewItem>("/admin/content/reviews", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: string, data: Partial<ReviewItem>) =>
      apiFetch<ReviewItem>(`/admin/content/reviews/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    delete: (id: string) =>
      apiFetch<void>(`/admin/content/reviews/${id}`, { method: "DELETE" }),
  },
  posts: {
    list: () => apiFetch<PostItem[]>("/admin/content/posts"),
    create: (data: Partial<PostItem>) =>
      apiFetch<PostItem>("/admin/content/posts", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: string, data: Partial<PostItem>) =>
      apiFetch<PostItem>(`/admin/content/posts/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    delete: (id: string) =>
      apiFetch<void>(`/admin/content/posts/${id}`, { method: "DELETE" }),
  },
  events: {
    list: () => apiFetch<EventItem[]>("/admin/events"),
    create: (data: Partial<EventItem>) =>
      apiFetch<EventItem>("/admin/events", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: string, data: Partial<EventItem>) =>
      apiFetch<EventItem>(`/admin/events/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    delete: (id: string) =>
      apiFetch<void>(`/admin/events/${id}`, { method: "DELETE" }),
  },
  media: {
    list: (folder?: string) =>
      apiFetch<MediaItem[]>(`/admin/media${folder ? `?folder=${folder}` : ""}`),
    uploadFile: (file: File, folder = "gallery", alt = "") => {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", folder);
      fd.append("alt", alt || file.name);
      return apiFetch<MediaItem>("/admin/media", { method: "POST", body: fd });
    },
    addUrl: (url: string, folder = "gallery", alt = "", caption = "") =>
      apiFetch<MediaItem>("/admin/media/url", {
        method: "POST",
        body: JSON.stringify({ url, folder, alt, caption }),
      }),
    update: (id: string, data: Partial<MediaItem>) =>
      apiFetch<MediaItem>(`/admin/media/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    delete: (id: string) =>
      apiFetch<void>(`/admin/media/${id}`, { method: "DELETE" }),
  },
  settings: {
    get: () => apiFetch<SiteSettings>("/admin/settings"),
    update: (data: Partial<SiteSettings>) =>
      apiFetch<SiteSettings>("/admin/settings", {
        method: "PUT",
        body: JSON.stringify(data),
      }),
  },
  activities: {
    list: () => apiFetch<ActivityItem[]>("/admin/activities"),
    create: (data: Partial<ActivityItem>) =>
      apiFetch<ActivityItem>("/admin/activities", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: string, data: Partial<ActivityItem>) =>
      apiFetch<ActivityItem>(`/admin/activities/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    delete: (id: string) =>
      apiFetch<void>(`/admin/activities/${id}`, { method: "DELETE" }),
  },
  availability: {
    listBlocked: () => apiFetch<BlockedSlotItem[]>("/admin/availability/blocked"),
    block: (data: { date: string; slot: string; reason: string }) =>
      apiFetch<BlockedSlotItem>("/admin/availability/blocked", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    unblock: (id: string) =>
      apiFetch<void>(`/admin/availability/blocked/${id}`, { method: "DELETE" }),
  },
  customers: {
    list: (q?: string) =>
      apiFetch<AdminCustomerItem[]>(
        `/admin/customers${q ? `?q=${encodeURIComponent(q)}` : ""}`
      ),
  },
  reports: {
    summary: (month?: string) =>
      apiFetch<ReportSummary>(
        `/admin/reports/summary${month ? `?month=${month}` : ""}`
      ),
  },
  users: {
    list: () => apiFetch<AdminUser[]>("/admin/users"),
    create: (data: { name: string; email: string; password: string; role: UserRole }) =>
      apiFetch<AdminUser>("/admin/users", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (
      id: string,
      data: { name?: string; role?: UserRole; status?: string; password?: string }
    ) =>
      apiFetch<AdminUser>(`/admin/users/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
  },
};
