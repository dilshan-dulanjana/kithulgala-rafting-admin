import type { Role } from "./types";

export const ROLE_NAMES: Record<Role, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN: "Admin",
  CONTENT_EDITOR: "Content editor",
  BOOKING_AGENT: "Booking agent",
};

type Area = "bookings" | "content" | "admin";
const AREAS: Record<Role, Area[]> = {
  SUPER_ADMIN: ["bookings", "content", "admin"],
  ADMIN: ["bookings", "content", "admin"],
  CONTENT_EDITOR: ["content"],
  BOOKING_AGENT: ["bookings"],
};

/** Only decides what to show. The API checks the role again on every request. */
export const can = (role: Role, area: Area) => AREAS[role].includes(area);

/** An Admin manages staff below them; only a Super Admin manages Admins. */
export const manageableRoles = (role: Role): Role[] =>
  role === "SUPER_ADMIN"
    ? ["ADMIN", "CONTENT_EDITOR", "BOOKING_AGENT", "SUPER_ADMIN"]
    : role === "ADMIN"
      ? ["CONTENT_EDITOR", "BOOKING_AGENT"]
      : [];

export const homeFor = (role: Role) => (can(role, "bookings") ? "/" : "/content");
