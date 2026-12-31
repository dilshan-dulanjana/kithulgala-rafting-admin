"use client";
import {
  BarChart3, CalendarCheck, CalendarDays, Compass, FileText, HelpCircle, History, Image as Photo, LayoutTemplate,
  Menu, Package, Settings, Sparkles, Star, UserCog, UserRound, Users, Video, type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { SITE_URL } from "@/lib/config";
import { can, homeFor, ROLE_NAMES } from "@/lib/roles";
import { useSession } from "@/lib/session";
import type { Role } from "@/lib/types";

type Entry = { href: string; label: string; icon: LucideIcon; area: "bookings" | "content" | "admin" | "all" };
export const NAV: Entry[] = [
  { href: "/", label: "Today", icon: BarChart3, area: "bookings" },
  { href: "/bookings", label: "Bookings", icon: CalendarCheck, area: "bookings" },
  { href: "/calendar", label: "Calendar", icon: CalendarDays, area: "bookings" },
  { href: "/customers", label: "Customers", icon: Users, area: "bookings" },
  { href: "/content", label: "Home page", icon: LayoutTemplate, area: "content" },
  { href: "/packages", label: "Packages", icon: Package, area: "content" },
  { href: "/activities", label: "Activities", icon: Compass, area: "content" },
  { href: "/events", label: "Offers", icon: Sparkles, area: "content" },
  { href: "/media", label: "Photos", icon: Photo, area: "content" },
  { href: "/videos", label: "Videos", icon: Video, area: "content" },
  { href: "/reviews", label: "Reviews", icon: Star, area: "content" },
  { href: "/faqs", label: "Questions", icon: HelpCircle, area: "content" },
  { href: "/posts", label: "Stories", icon: FileText, area: "content" },
  { href: "/settings", label: "Settings", icon: Settings, area: "admin" },
  { href: "/users", label: "Staff", icon: UserCog, area: "admin" },
  { href: "/audit", label: "Activity log", icon: History, area: "admin" },
  { href: "/account", label: "My account", icon: UserRound, area: "all" },
];
export const navFor = (role: Role) => NAV.filter((n) => n.area === "all" || can(role, n.area));

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const { status, user } = useSession();
  const login = path === "/login";
  const entry = NAV.find((n) => n.href === path);
  const allowed = !user || !entry || entry.area === "all" || can(user.role, entry.area);

  useEffect(() => {
    if (status === "out" && !login) router.replace("/login");
    if (status === "in" && user && (login || !allowed)) router.replace(homeFor(user.role));
  }, [status, user, login, allowed, router]);

  if (login) return <main id="main">{children}</main>;
  if (status !== "in" || !user || !allowed)
    return (
      <p role="status" className="p-8">
        Checking your account…
      </p>
    );

  const items = navFor(user.role);
  const tabs = items.slice(0, 4);
  const current = (href: string) => (path === href ? ("page" as const) : undefined);
  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[15rem_1fr]">
      <aside className="hidden bg-ink text-foam lg:block">
        <div className="sticky top-0 flex h-dvh flex-col overflow-y-auto p-4">
          <p className="px-3 font-display text-2xl font-extrabold">Kithulgala Rafting</p>
          <p className="px-3 pb-4 text-sm text-reed">
            {user.name}, {ROLE_NAMES[user.role]}
          </p>
          <nav aria-label="Main">
            {items.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} aria-current={current(href)} className="flex min-h-10 items-center gap-3 rounded-md px-3 hover:bg-river aria-[current]:bg-river aria-[current]:font-bold">
                <Icon size={18} aria-hidden="true" /> {label}
              </Link>
            ))}
          </nav>
          <a href={SITE_URL} target="_blank" rel="noreferrer" className="mt-auto px-3 py-3 underline underline-offset-4">
            View website
          </a>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="flex min-h-14 items-center bg-ink px-4 pt-[env(safe-area-inset-top)] text-foam lg:hidden">
          <Link href={homeFor(user.role)} className="font-display text-2xl font-extrabold">
            Kithulgala Rafting
          </Link>
        </header>
        <main id="main" className="mx-auto max-w-5xl px-4 py-6 pb-28 sm:px-6 lg:py-10">
          {children}
        </main>
      </div>
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 flex border-t border-reed bg-foam pb-[env(safe-area-inset-bottom)] lg:hidden">
        {[...tabs, { href: "/more", label: "More", icon: Menu }].map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={current(href)}
            className="flex min-h-15 flex-1 flex-col items-center justify-center gap-0.5 border-t-4 border-transparent text-xs font-bold text-moss aria-[current]:border-helmet aria-[current]:text-ink"
          >
            <Icon size={22} aria-hidden="true" /> {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
