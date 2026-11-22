"use client";
import React, { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { adminApi, type SiteSettings } from "@/lib/api";
import { Save, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

export default function SettingsPage() {
  const [s, setS] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi.settings
      .get()
      .then(setS)
      .catch((err) => toast.error(err instanceof Error ? err.message : "Failed to load settings"))
      .finally(() => setLoading(false));
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!s) return;
    setSaving(true);
    try {
      const updated = await adminApi.settings.update(s);
      setS(updated);
      toast.success("Settings saved & published!");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-5 pb-20">
        <div>
          <h1 className="font-display text-2xl font-bold text-cream">Site Settings</h1>
          <p className="text-cream/55 text-xs">Contact phone, WhatsApp, social links & SEO</p>
        </div>

        {loading || !s ? (
          <div className="py-16 flex justify-center"><Loader2 className="w-7 h-7 text-sun-yellow animate-spin" /></div>
        ) : (
          <form onSubmit={save} className="space-y-4 max-w-2xl">
            <div className="glass-card p-4 space-y-3">
              <h2 className="font-bold text-sm text-sun-yellow">Contact Details</h2>
              {[
                { key: "whatsapp_number", label: "WhatsApp Number (with country code, e.g. +94771234567)" },
                { key: "phone_number", label: "Display Phone Number" },
                { key: "email", label: "Contact Email" },
                { key: "address", label: "Location Address" },
                { key: "google_maps_url", label: "Google Maps Link" },
              ].map(({ key, label }) => (
                <div key={key} className="space-y-1">
                  <label className="text-xs text-cream/70">{label}</label>
                  <input
                    className="input-field text-sm"
                    value={String(s[key as keyof SiteSettings] ?? "")}
                    onChange={(e) => setS({ ...s, [key]: e.target.value })}
                  />
                </div>
              ))}
            </div>

            <div className="glass-card p-4 space-y-3">
              <h2 className="font-bold text-sm text-sun-yellow">Social Media</h2>
              {[
                { key: "facebook_url", label: "Facebook URL" },
                { key: "instagram_url", label: "Instagram URL" },
                { key: "youtube_channel_url", label: "YouTube Channel URL" },
                { key: "tripadvisor_url", label: "TripAdvisor URL" },
              ].map(({ key, label }) => (
                <div key={key} className="space-y-1">
                  <label className="text-xs text-cream/70">{label}</label>
                  <input
                    className="input-field text-sm"
                    value={String(s[key as keyof SiteSettings] ?? "")}
                    onChange={(e) => setS({ ...s, [key]: e.target.value })}
                  />
                </div>
              ))}
            </div>

            <div className="glass-card p-4 space-y-3">
              <h2 className="font-bold text-sm text-sun-yellow">SEO Defaults</h2>
              <div className="space-y-1">
                <label className="text-xs text-cream/70">Browser Tab Title</label>
                <input className="input-field text-sm" value={s.seo_title} onChange={(e) => setS({ ...s, seo_title: e.target.value })} />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-cream/70">Meta Description</label>
                <textarea rows={2} className="input-field text-sm" value={s.seo_description} onChange={(e) => setS({ ...s, seo_description: e.target.value })} />
              </div>
            </div>

            <button type="submit" disabled={saving} className="btn-primary w-full md:w-auto px-8">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {saving ? "Saving..." : "Save Settings"}
            </button>
          </form>
        )}
      </div>
    </AppShell>
  );
}
