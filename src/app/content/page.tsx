"use client";
import React, { useEffect, useState, useCallback } from "react";
import AppShell from "@/components/AppShell";
import ImagePicker from "@/components/ImagePicker";
import { adminApi, SITE_URL, type PageSectionItem } from "@/lib/api";
import {
  Save,
  Eye,
  EyeOff,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  ExternalLink,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";

const SECTION_META: Record<string, { label: string; desc: string }> = {
  hero: { label: "Hero Banner", desc: "Top headline, buttons, background photo & stats" },
  about: { label: "Why Choose Us (About)", desc: "Story paragraphs, mini stats & 6 feature cards" },
  packages: { label: "Packages Header", desc: "Title and subtitle above your rafting packages" },
  events: { label: "Events & Offers Header", desc: "Title above upcoming promotions" },
  gallery: { label: "Photo Gallery Header", desc: "Gallery title & Instagram button link" },
  reviews: { label: "Reviews Header", desc: "Guest testimonials section heading" },
  booking: { label: "Booking Section", desc: "Heading and trust badges below booking form" },
  faq: { label: "FAQ Header", desc: "Frequently asked questions heading" },
  blog: { label: "Blog Header", desc: "Adventure stories section heading" },
  contact: { label: "Contact Section", desc: "Contact intro text and heading" },
  footer: { label: "Footer", desc: "Bottom tagline and copyright text" },
};

const HERO_ICONS = ["users", "clock", "shield", "waves", "star", "award"];
const FEATURE_ICONS = ["shield", "award", "clock", "users", "leaf", "zap", "waves", "star"];

export default function ContentControlPage() {
  const [sections, setSections] = useState<PageSectionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [draft, setDraft] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await adminApi.sections.list();
      setSections(list);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to load sections");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openEditor = (item: PageSectionItem) => {
    setSelectedKey(item.key);
    setDraft(structuredClone(item.data));
  };

  const setField = (field: string, value: unknown) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  const saveSection = async () => {
    if (!selectedKey) return;
    setSaving(true);
    try {
      const updated = await adminApi.sections.update(selectedKey, draft);
      setSections((prev) =>
        prev.map((s) => (s.key === selectedKey ? updated : s))
      );
      toast.success("Saved! Live landing page updated.");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const toggleQuickVisible = async (item: PageSectionItem) => {
    const nextData = { ...item.data, visible: !Boolean(item.data.visible) };
    try {
      const updated = await adminApi.sections.update(item.key, nextData);
      setSections((prev) => prev.map((s) => (s.key === item.key ? updated : s)));
      toast.success(
        nextData.visible
          ? `${SECTION_META[item.key]?.label ?? item.key} is now visible`
          : `${SECTION_META[item.key]?.label ?? item.key} hidden from site`
      );
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not update visibility");
    }
  };

  // ── Editor View ─────────────────────────────────────────────────────────────
  if (selectedKey) {
    const meta = SECTION_META[selectedKey] ?? { label: selectedKey, desc: "" };
    const visible = Boolean(draft.visible ?? true);

    return (
      <AppShell>
        <div className="space-y-5 pb-20">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setSelectedKey(null)}
              className="btn-secondary text-xs px-3"
            >
              <ChevronLeft className="w-4 h-4" /> All Sections
            </button>
            <a
              href={SITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-leaf-green font-semibold inline-flex items-center gap-1"
            >
              Preview Site <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div>
            <h1 className="font-display text-2xl font-bold text-cream">{meta.label}</h1>
            <p className="text-cream/55 text-xs">{meta.desc}</p>
          </div>

          {/* Visibility toggle */}
          <div className="glass-card p-4 flex items-center justify-between gap-3">
            <div>
              <div className="font-semibold text-sm text-cream">Show on Landing Page</div>
              <div className="text-xs text-cream/50">
                Turn off to temporarily hide this entire section
              </div>
            </div>
            <button
              type="button"
              onClick={() => setField("visible", !visible)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                visible
                  ? "bg-leaf-green/20 text-leaf-green border border-leaf-green/40"
                  : "bg-white/10 text-cream/50 border border-white/15"
              }`}
            >
              {visible ? "Visible" : "Hidden"}
            </button>
          </div>

          {/* HERO FORM */}
          {selectedKey === "hero" && (
            <div className="space-y-4">
              {/* Live Mini Preview */}
              <div className="rounded-2xl p-5 border border-sun-yellow/30 bg-gradient-to-br from-forest-green/40 to-charcoal">
                <span className="inline-block text-[11px] font-bold uppercase px-2.5 py-1 rounded-full bg-sun-yellow/20 text-sun-yellow mb-2">
                  {String(draft.badge ?? "")}
                </span>
                <div className="font-display text-xl font-bold text-cream leading-tight">
                  {String(draft.title_line1 ?? "")}{" "}
                  <span className="text-sun-yellow">{String(draft.title_highlight ?? "")}</span>{" "}
                  <span className="text-leaf-green">{String(draft.title_line3 ?? "")}</span>
                </div>
                <p className="text-xs text-cream/70 mt-2 line-clamp-2">
                  {String(draft.subtitle ?? "")}
                </p>
              </div>

              <div className="glass-card p-4 space-y-4">
                <Field label="Top Badge Text" value={String(draft.badge ?? "")} onChange={(v) => setField("badge", v)} />
                <Field label="Headline Line 1" value={String(draft.title_line1 ?? "")} onChange={(v) => setField("title_line1", v)} />
                <Field label="Highlighted Headline (Yellow/Green)" value={String(draft.title_highlight ?? "")} onChange={(v) => setField("title_highlight", v)} />
                <Field label="Headline Line 3" value={String(draft.title_line3 ?? "")} onChange={(v) => setField("title_line3", v)} />
                <TextArea label="Description" value={String(draft.subtitle ?? "")} onChange={(v) => setField("subtitle", v)} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field label="Primary Button Text" value={String(draft.primary_cta_label ?? "")} onChange={(v) => setField("primary_cta_label", v)} />
                  <Field label="Primary Button Link" value={String(draft.primary_cta_href ?? "")} onChange={(v) => setField("primary_cta_href", v)} />
                  <Field label="Secondary Button Text" value={String(draft.secondary_cta_label ?? "")} onChange={(v) => setField("secondary_cta_label", v)} />
                  <Field label="Secondary Button Link" value={String(draft.secondary_cta_href ?? "")} onChange={(v) => setField("secondary_cta_href", v)} />
                </div>
                <ImagePicker
                  label="Hero Background Photo (optional)"
                  value={String(draft.background_image_url ?? "")}
                  onChange={(url) => setField("background_image_url", url)}
                  folder="hero"
                />
              </div>

              {/* Hero Stats */}
              <div className="glass-card p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-cream">Hero Stat Cards</h3>
                  <button
                    type="button"
                    onClick={() => {
                      const stats = (draft.stats as Record<string, string>[]) ?? [];
                      setField("stats", [...stats, { value: "100%", label: "New Stat", icon: "waves" }]);
                    }}
                    className="btn-secondary text-xs py-1.5 px-3 min-h-0"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                </div>
                {((draft.stats as Record<string, string>[]) ?? []).map((st, idx) => (
                  <div key={idx} className="bg-charcoal p-3 rounded-xl border border-white/10 space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        className="input-field text-sm"
                        placeholder="Value (e.g. 5000+)"
                        value={st.value}
                        onChange={(e) => {
                          const next = [...((draft.stats as Record<string, string>[]) ?? [])];
                          next[idx] = { ...next[idx], value: e.target.value };
                          setField("stats", next);
                        }}
                      />
                      <input
                        className="input-field text-sm"
                        placeholder="Label"
                        value={st.label}
                        onChange={(e) => {
                          const next = [...((draft.stats as Record<string, string>[]) ?? [])];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setField("stats", next);
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <select
                        className="input-field text-xs flex-1"
                        value={st.icon}
                        onChange={(e) => {
                          const next = [...((draft.stats as Record<string, string>[]) ?? [])];
                          next[idx] = { ...next[idx], icon: e.target.value };
                          setField("stats", next);
                        }}
                      >
                        {HERO_ICONS.map((ic) => (
                          <option key={ic} value={ic}>{ic}</option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          const next = ((draft.stats as Record<string, string>[]) ?? []).filter((_, i) => i !== idx);
                          setField("stats", next);
                        }}
                        className="p-2.5 rounded-lg bg-red-500/15 text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* FOOTER FORM */}
          {selectedKey === "footer" && (
            <div className="glass-card p-4 space-y-4">
              <TextArea label="Footer Brand Tagline" value={String(draft.tagline ?? "")} onChange={(v) => setField("tagline", v)} />
              <Field label="Copyright Line" value={String(draft.copyright ?? "")} onChange={(v) => setField("copyright", v)} />
            </div>
          )}

          {/* GENERIC SECTION HEADER + SECTION-SPECIFIC FIELDS */}
          {selectedKey !== "hero" && selectedKey !== "footer" && (
            <div className="space-y-4">
              <div className="glass-card p-4 space-y-4">
                <Field label="Small Eyebrow Label (Green)" value={String(draft.eyebrow ?? "")} onChange={(v) => setField("eyebrow", v)} />
                <Field label="Main Heading" value={String(draft.title ?? "")} onChange={(v) => setField("title", v)} />
                <Field label="Highlighted Word(s)" value={String(draft.highlight ?? "")} onChange={(v) => setField("highlight", v)} />
                <TextArea label="Subtitle" value={String(draft.subtitle ?? "")} onChange={(v) => setField("subtitle", v)} />

                {selectedKey === "gallery" && (
                  <Field
                    label="Instagram Profile Link"
                    value={String(draft.instagram_url ?? "")}
                    onChange={(v) => setField("instagram_url", v)}
                  />
                )}

                {selectedKey === "contact" && (
                  <TextArea
                    label="Contact Intro Paragraph"
                    value={String(draft.intro ?? "")}
                    onChange={(v) => setField("intro", v)}
                  />
                )}
              </div>

              {selectedKey === "booking" && (
                <div className="glass-card p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-sm text-cream">Trust Badges</h3>
                    <button
                      type="button"
                      onClick={() =>
                        setField("trust_badges", [...((draft.trust_badges as string[]) ?? []), "New Badge"])
                      }
                      className="btn-secondary text-xs py-1.5 px-3 min-h-0"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add
                    </button>
                  </div>
                  {((draft.trust_badges as string[]) ?? []).map((b, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        className="input-field text-sm"
                        value={b}
                        onChange={(e) => {
                          const next = [...((draft.trust_badges as string[]) ?? [])];
                          next[idx] = e.target.value;
                          setField("trust_badges", next);
                        }}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setField(
                            "trust_badges",
                            ((draft.trust_badges as string[]) ?? []).filter((_, i) => i !== idx)
                          )
                        }
                        className="p-2.5 rounded-lg bg-red-500/15 text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {selectedKey === "about" && (
                <>
                  <div className="glass-card p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-sm text-cream">Story Paragraphs</h3>
                      <button
                        type="button"
                        onClick={() =>
                          setField("paragraphs", [...((draft.paragraphs as string[]) ?? []), ""])
                        }
                        className="btn-secondary text-xs py-1.5 px-3 min-h-0"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add
                      </button>
                    </div>
                    {((draft.paragraphs as string[]) ?? []).map((p, idx) => (
                      <div key={idx} className="space-y-1.5">
                        <textarea
                          rows={3}
                          className="input-field text-sm"
                          value={p}
                          onChange={(e) => {
                            const next = [...((draft.paragraphs as string[]) ?? [])];
                            next[idx] = e.target.value;
                            setField("paragraphs", next);
                          }}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setField(
                              "paragraphs",
                              ((draft.paragraphs as string[]) ?? []).filter((_, i) => i !== idx)
                            )
                          }
                          className="text-xs text-red-400"
                        >
                          Remove paragraph
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="glass-card p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-sm text-cream">Feature Cards</h3>
                      <button
                        type="button"
                        onClick={() =>
                          setField("features", [
                            ...((draft.features as Record<string, string>[]) ?? []),
                            { icon: "shield", title: "New Feature", description: "" },
                          ])
                        }
                        className="btn-secondary text-xs py-1.5 px-3 min-h-0"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add
                      </button>
                    </div>
                    {((draft.features as Record<string, string>[]) ?? []).map((f, idx) => (
                      <div key={idx} className="bg-charcoal p-3 rounded-xl border border-white/10 space-y-2">
                        <div className="flex gap-2">
                          <select
                            className="input-field text-xs w-28"
                            value={f.icon}
                            onChange={(e) => {
                              const next = [...((draft.features as Record<string, string>[]) ?? [])];
                              next[idx] = { ...next[idx], icon: e.target.value };
                              setField("features", next);
                            }}
                          >
                            {FEATURE_ICONS.map((ic) => (
                              <option key={ic} value={ic}>{ic}</option>
                            ))}
                          </select>
                          <input
                            className="input-field text-sm flex-1"
                            placeholder="Feature title"
                            value={f.title}
                            onChange={(e) => {
                              const next = [...((draft.features as Record<string, string>[]) ?? [])];
                              next[idx] = { ...next[idx], title: e.target.value };
                              setField("features", next);
                            }}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setField(
                                "features",
                                ((draft.features as Record<string, string>[]) ?? []).filter((_, i) => i !== idx)
                              )
                            }
                            className="p-2.5 rounded-lg bg-red-500/15 text-red-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          className="input-field text-sm"
                          placeholder="Short explanation"
                          value={f.description}
                          onChange={(e) => {
                            const next = [...((draft.features as Record<string, string>[]) ?? [])];
                            next[idx] = { ...next[idx], description: e.target.value };
                            setField("features", next);
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* Sticky Save Bar */}
          <div className="fixed bottom-16 md:bottom-0 inset-x-0 md:left-64 z-30 bg-charcoal-800/95 backdrop-blur border-t border-white/10 p-3 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setSelectedKey(null)}
              className="btn-secondary text-sm"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={saveSection}
              className="btn-primary text-sm flex-1 md:flex-none md:px-8"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {saving ? "Saving..." : "Save & Publish"}
            </button>
          </div>
        </div>
      </AppShell>
    );
  }

  // ── Section List View ───────────────────────────────────────────────────────
  return (
    <AppShell>
      <div className="space-y-5">
        <div>
          <h1 className="font-display text-2xl font-bold text-cream">Landing Page Content</h1>
          <p className="text-cream/55 text-xs md:text-sm">
            Tap any section to edit text, photos, or show/hide it on the live website.
          </p>
        </div>

        {loading ? (
          <div className="py-16 flex justify-center">
            <Loader2 className="w-7 h-7 text-sun-yellow animate-spin" />
          </div>
        ) : (
          <div className="space-y-2.5">
            {sections.map((item) => {
              const meta = SECTION_META[item.key] ?? { label: item.key, desc: "" };
              const visible = Boolean(item.data.visible ?? true);
              return (
                <div
                  key={item.key}
                  className="glass-card p-4 flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => openEditor(item)}
                    className="flex-1 text-left min-w-0 cursor-pointer"
                  >
                    <div className="font-semibold text-cream text-sm">{meta.label}</div>
                    <div className="text-xs text-cream/50 truncate">{meta.desc}</div>
                    {item.updated_by && (
                      <div className="text-[11px] text-cream/35 mt-0.5">
                        Last edited by {item.updated_by}
                      </div>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleQuickVisible(item)}
                    className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
                      visible
                        ? "bg-leaf-green/15 border-leaf-green/30 text-leaf-green"
                        : "bg-white/5 border-white/10 text-cream/40"
                    }`}
                    title={visible ? "Visible on site" : "Hidden from site"}
                  >
                    {visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditor(item)}
                    className="p-2.5 rounded-xl bg-sun-yellow/15 text-sun-yellow cursor-pointer"
                    aria-label={`Edit ${meta.label}`}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-semibold text-cream/70">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="input-field text-sm"
      />
    </div>
  );
}

function TextArea({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-semibold text-cream/70">{label}</label>
      <textarea
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="input-field text-sm"
      />
    </div>
  );
}
