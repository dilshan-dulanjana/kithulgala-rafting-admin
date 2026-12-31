"use client";
import { Crud } from "@/components/Crud";
import type { FieldSpec } from "@/lib/fields";
import { hiddenLabel, PUBLISH } from "@/lib/options";

const FIELDS: FieldSpec[] = [
  { name: "title", label: "Title", kind: "text", max: 200, required: true },
  { name: "status", label: "Show it", kind: "select", options: PUBLISH },
  { name: "summary", label: "Summary", kind: "textarea", max: 500, hint: "Shown on the home page and in Google." },
  { name: "cover_image", label: "Photo", kind: "image", folder: "blog" },
  { name: "content_html", label: "Story", kind: "rich" },
  { name: "author", label: "Written by", kind: "text", max: 120 },
];

export default function StoriesPage() {
  return (
    <Crud<{ id: string; title: string; summary: string; cover_image: string; status: string }>
      title="Stories"
      noun="story"
      path="/admin/content/posts"
      fields={FIELDS}
      blank={{ status: "DRAFT", summary: "", cover_image: "", content_html: "", author: "Kithulgala Rafting" }}
      empty="No stories yet. Write about a trip, the river or the season."
      row={(p) => ({ title: p.title, detail: p.summary, image: p.cover_image, hidden: hiddenLabel(p.status) })}
    />
  );
}
