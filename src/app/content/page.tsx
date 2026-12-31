"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { Editor } from "@/components/Editor";
import { Loaded, Sheet, Tag, Title } from "@/components/ui";
import { SITE_URL } from "@/lib/config";
import type { FieldSpec } from "@/lib/fields";
import { moment } from "@/lib/format";
import { api, useLoad } from "@/lib/session";
import type { SectionDoc } from "@/lib/types";

const EXTRA: Record<string, { name: string; fields?: FieldSpec[] }> = {
  hero: {
    name: "Top of the page",
    fields: [
      { name: "background_image_url", label: "Wide photo, for computers", kind: "image", folder: "hero" },
      { name: "mobile_image_url", label: "Tall photo, for phones", kind: "image", folder: "hero", hint: "Most visitors use a phone, so choose this one with care." },
      { name: "primary_cta_label", label: "Yellow button text", kind: "text", max: 40, required: true },
      { name: "primary_cta_href", label: "Yellow button link", kind: "url", hint: "/book opens the booking page." },
      { name: "secondary_cta_label", label: "Second button text", kind: "text", max: 40, hint: "Leave empty for no second button." },
      { name: "secondary_cta_href", label: "Second button link", kind: "url" },
    ],
  },
  packages: { name: "Packages" },
  activities: { name: "Activities" },
  events: { name: "Offers" },
  steps: { name: "How booking works", fields: [{ name: "steps", label: "Steps", kind: "items", max: 6 }] },
  about: {
    name: "About",
    fields: [
      { name: "image_url", label: "Photo", kind: "image", folder: "general" },
      { name: "paragraphs", label: "Paragraphs", kind: "lines" },
      { name: "features", label: "Points", kind: "items", max: 8 },
    ],
  },
  gallery: { name: "Gallery" },
  reviews: { name: "Reviews" },
  faq: { name: "Questions" },
  blog: { name: "Stories" },
  contact: { name: "Contact and map" },
  footer: {
    name: "Bottom of the page",
    fields: [
      { name: "tagline", label: "Line under the name", kind: "text", max: 300 },
      { name: "copyright", label: "Copyright", kind: "text", max: 200 },
    ],
  },
};
const COMMON: FieldSpec[] = [
  { name: "visible", label: "Show this section", kind: "toggle" },
  { name: "title", label: "Heading", kind: "text", max: 120 },
  { name: "subtitle", label: "Text under the heading", kind: "textarea", max: 500 },
];

export default function HomePageEditor() {
  const list = useLoad<SectionDoc[]>("/admin/content/sections");
  const [editing, setEditing] = useState<SectionDoc | null>(null);
  const section = editing && EXTRA[editing.key];
  return (
    <>
      <Title
        action={
          <a href={SITE_URL} target="_blank" rel="noreferrer" className="btn btn-line">
            View website
          </a>
        }
      >
        Home page
      </Title>
      <Loaded {...list} />
      <ul className="space-y-2">
        {list.data?.map((s) => (
          <li key={s.key} className="panel flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-bold">
                {EXTRA[s.key]?.name ?? s.key} {!s.data.visible && <Tag>Hidden</Tag>}
              </p>
              <p className="truncate text-sm text-moss">{String(s.data.title || s.data.tagline || "")}</p>
              {s.updated_at && <p className="text-sm text-moss">Changed {moment(s.updated_at)}</p>}
            </div>
            <button type="button" className="btn btn-line" aria-label={`Edit ${EXTRA[s.key]?.name ?? s.key}`} onClick={() => setEditing(s)}>
              Edit
            </button>
          </li>
        ))}
      </ul>
      {editing && section && (
        <Sheet title={section.name} onClose={() => setEditing(null)}>
          <Editor
            initial={editing.data}
            fields={editing.key === "footer" ? (section.fields ?? []) : [...COMMON, ...(section.fields ?? [])]}
            onSave={async (values) => {
              await api(`/admin/content/sections/${editing.key}`, { method: "PUT", body: { ...editing.data, ...values } });
              toast.success("Saved. The website is updated.");
              setEditing(null);
              list.reload();
            }}
          />
        </Sheet>
      )}
    </>
  );
}
