"use client";
import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Calendar,
  LayoutTemplate,
  Image as ImageIcon,
  MoreHorizontal,
  Package,
  Star,
  HelpCircle,
  FileText,
  Sparkles,
  Settings,
  Users,
  Waves,
  ExternalLink,
  LogOut,
  Loader2,
  Compass,
  BarChart3,
  CalendarDays,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { SITE_URL } from "@/lib/api";

const MOBILE_TABS = [
  { label: "Home", href: "/", icon: LayoutDashboard },
  { label: "Calendar", href: "/calendar", icon: CalendarDays },
  { label: "Bookings", href: "/bookings", icon: Calendar },
  { label: "Content", href: "/content", icon: LayoutTemplate },
  { label: "More", href: "/more", icon: MoreHorizontal },
];

const DESKTOP_NAV = [
  { label: "Home", href: "/", icon: LayoutDashboard },
  { label: "Booking Calendar", href: "/calendar", icon: CalendarDays },
  { label: "Bookings & Paid", href: "/bookings", icon: Calendar },
  { label: "Reports", href: "/reports", icon: BarChart3 },
  { label: "Activities", href: "/activities", icon: Compass },
  { label: "Packages", href: "/packages", icon: Package },
  { label: "Landing Content", href: "/content", icon: LayoutTemplate },
  { label: "Gallery / Media", href: "/media", icon: ImageIcon },
  { label: "Events & Promos", href: "/events", icon: Sparkles },
  { label: "Reviews", href: "/reviews", icon: Star },
  { label: "FAQs", href: "/faqs", icon: HelpCircle },
  { label: "Blog Posts", href: "/posts", icon: FileText },
  { label: "Customers", href: "/customers", icon: Users },
  { label: "Site Settings", href: "/settings", icon: Settings, adminOnly: true },
  { label: "Staff Users", href: "/users", icon: Users, adminOnly: true },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();

  // Register minimal PWA service worker
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 admin-bg">
        <div className="w-12 h-12 rounded-2xl bg-sun-yellow flex items-center justify-center">
          <Waves className="w-6 h-6 text-charcoal" />
        </div>
        <Loader2 className="w-6 h-6 text-sun-yellow animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  const isAdmin = user.role === "SUPER_ADMIN" || user.role === "ADMIN";

  return (
    <div className="min-h-screen flex flex-col md:flex-row admin-bg">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:flex-col w-64 bg-charcoal-800 border-r border-white/10 sticky top-0 h-screen flex-shrink-0">
        <div className="p-5 border-b border-white/10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sun-yellow flex items-center justify-center">
            <Waves className="w-5 h-5 text-charcoal" />
          </div>
          <div>
            <div className="font-display font-bold text-cream text-sm">Kithulgala</div>
            <div className="text-sun-yellow text-xs font-semibold">Admin CMS</div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {DESKTOP_NAV.filter((i) => !i.adminOnly || isAdmin).map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? "bg-sun-yellow/15 text-sun-yellow border border-sun-yellow/30"
                    : "text-cream/70 hover:text-cream hover:bg-white/5"
                }`}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-1">
          <a
            href={SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-leaf-green hover:bg-leaf-green/10 transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            View Live Landing Page
          </a>
          <button
            onClick={() => logout()}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out ({user.name})
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="md:hidden sticky top-0 z-30 bg-charcoal/95 backdrop-blur border-b border-white/10 px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-sun-yellow flex items-center justify-center">
            <Waves className="w-4 h-4 text-charcoal" />
          </div>
          <span className="font-display font-bold text-sm text-cream">KR Admin</span>
        </Link>
        <a
          href={SITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-leaf-green/20 text-leaf-green border border-leaf-green/30"
        >
          Live Site <ExternalLink className="w-3 h-3" />
        </a>
      </header>

      {/* Main Content */}
      <main className="flex-1 min-w-0 px-4 py-5 pb-24 md:pb-10 md:px-8 md:py-7 max-w-6xl w-full mx-auto">
        {children}
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-charcoal-800/95 backdrop-blur border-t border-white/10 safe-bottom">
        <div className="grid grid-cols-5 h-16">
          {MOBILE_TABS.map((tab) => {
            const Icon = tab.icon;
            const active =
              tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                  active ? "text-sun-yellow" : "text-cream/55"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
