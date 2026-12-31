"use client";
import { Crud } from "@/components/Crud";
import type { FieldSpec } from "@/lib/fields";
import { money } from "@/lib/format";
import { DIFFICULTY, hiddenLabel, PUBLISH } from "@/lib/options";

interface Package {
  id: string;
  title: string;
  status: string;
  images: { url: string }[];
  pricing: { audience: string; age_group: string; currency: string; amount: number }[];
}
const FIELDS: FieldSpec[] = [
  { name: "title", label: "Name", kind: "text", max: 160, required: true },
  { name: "status", label: "Show it", kind: "select", options: PUBLISH },
  { name: "summary", label: "One-line summary", kind: "text", max: 400 },
  { name: "images", label: "Photos", kind: "images", folder: "packages" },
  { name: "pricing", label: "Prices", kind: "prices" },
  { name: "duration_minutes", label: "Length in minutes", kind: "number", min: 15, max: 1440, required: true },
  { name: "min_age", label: "Youngest age", kind: "number", min: 3, max: 99, required: true },
  { name: "difficulty", label: "Difficulty", kind: "select", options: DIFFICULTY },
  { name: "description_html", label: "Full description", kind: "rich" },
  { name: "itinerary", label: "What happens on the day", kind: "lines" },
  { name: "inclusions", label: "Included", kind: "lines", placeholder: "Life jacket and helmet" },
  { name: "exclusions", label: "Not included", kind: "lines" },
  { name: "youtube_urls", label: "YouTube links", kind: "lines", placeholder: "https://youtu.be/…" },
  { name: "order", label: "Position", kind: "number", hint: "Lower numbers come first." },
];

export default function PackagesPage() {
  return (
    <Crud<Package>
      title="Packages"
      noun="package"
      path="/admin/packages"
      fields={FIELDS}
      blank={{ status: "DRAFT", duration_minutes: 120, min_age: 12, difficulty: "MODERATE", pricing: [], images: [], order: 0 }}
      empty="No packages yet. Add your first one."
      row={(p) => ({
        title: p.title,
        image: p.images[0]?.url,
        hidden: hiddenLabel(p.status),
        detail: p.pricing
          .filter((x) => x.age_group === "ADULT")
          .map((x) => money(x.amount, x.currency))
          .join(" or "),
      })}
    />
  );
}
