"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import { useAuth } from "@/lib/auth";
import {
  Package,
  Sparkles,
  Star,
  HelpCircle,
  FileText,
  Settings,
  Users,
  Smartphone,
  LogOut,
  ChevronRight,
  Compass,
  BarChart3,
  Image as ImageIcon,
} from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
}

export default function MorePage() {
  const { user, logout } = useAuth();
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const isAdmin = user?.role === "SUPER_ADMIN" || user?.role === "ADMIN";

  const LINKS = [
    { label: "Monthly Reports", href: "/reports", icon: BarChart3 },
    { label: "Activities (Multi-Select)", href: "/activities", icon: Compass },
    { label: "Rafting Packages", href: "/packages", icon: Package },
    { label: "Gallery & Media", href: "/media", icon: ImageIcon },
    { label: "Customers", href: "/customers", icon: Users },
    { label: "Events & Promo Codes", href: "/events", icon: Sparkles },
    { label: "Guest Reviews", href: "/reviews", icon: Star },
    { label: "FAQs", href: "/faqs", icon: HelpCircle },
    { label: "Blog Posts", href: "/posts", icon: FileText },
    ...(isAdmin
      ? [
          { label: "Site Settings & WhatsApp", href: "/settings", icon: Settings },
          { label: "Staff Users", href: "/users", icon: Users },
        ]
      : []),
  ];

  return (
    <AppShell>
      <div className="space-y-5">
        <div>
          <h1 className="font-display text-2xl font-bold text-cream">More</h1>
          <p className="text-cream/55 text-xs">
            Signed in as {user?.name} ({user?.role})
          </p>
        </div>

        <div className="space-y-2">
          {LINKS.map(({ label, href, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="glass-card p-4 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <Icon className="w-5 h-5 text-sun-yellow" />
                <span className="font-semibold text-sm text-cream">{label}</span>
              </div>
              <ChevronRight className="w-4 h-4 text-cream/40" />
            </Link>
          ))}
        </div>

        {/* Install on Phone Card */}
        <div className="glass-card p-4 space-y-2 border-leaf-green/30">
          <div className="flex items-center gap-2 font-bold text-sm text-leaf-green">
            <Smartphone className="w-4 h-4" /> Install Admin App on Phone
          </div>
          {installEvent ? (
            <button
              onClick={() => installEvent.prompt()}
              className="btn-primary w-full text-sm mt-1"
            >
              Install to Home Screen
            </button>
          ) : (
            <p className="text-xs text-cream/60 leading-relaxed">
              <strong>Android (Chrome):</strong> Tap the 3-dot menu → <em>Add to Home screen</em>.<br />
              <strong>iPhone (Safari):</strong> Tap the Share icon → <em>Add to Home Screen</em>.
            </p>
          )}
        </div>

        <button onClick={() => logout()} className="btn-danger w-full text-sm">
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>
    </AppShell>
  );
}
