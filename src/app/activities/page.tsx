"use client";
import { Crud } from "@/components/Crud";
import type { FieldSpec } from "@/lib/fields";
import { money } from "@/lib/format";
import { DIFFICULTY } from "@/lib/options";

interface Activity {
  id: string;
  name: string;
  is_active: boolean;
  price_local: number;
  price_foreign: number;
  images: { url: string }[];
}
const FIELDS: FieldSpec[] = [
  { name: "name", label: "Name", kind: "text", max: 140, required: true },
  { name: "is_active", label: "Show on the website", kind: "toggle" },
  { name: "description", label: "Description", kind: "textarea", max: 3000 },
  { name: "price_foreign", label: "Visitor price", unit: "USD", kind: "money", required: true },
  { name: "price_local", label: "Sri Lankan price", unit: "Rs", kind: "money", required: true },
  { name: "duration_minutes", label: "Length in minutes", kind: "number", min: 15, max: 1440, required: true },
  { name: "difficulty", label: "Difficulty", kind: "select", options: DIFFICULTY },
  { name: "images", label: "Photos", kind: "images", folder: "activities" },
  { name: "order", label: "Position", kind: "number", hint: "Lower numbers come first." },
];

export default function ActivitiesPage() {
  return (
    <Crud<Activity>
      title="Activities"
      noun="activity"
      path="/admin/activities"
      fields={FIELDS}
      blank={{ is_active: true, duration_minutes: 60, difficulty: "EASY", images: [], order: 0 }}
      empty="No activities yet. Add your first one."
      row={(a) => ({
        title: a.name,
        image: a.images[0]?.url,
        hidden: a.is_active ? undefined : "Hidden",
        detail: `${money(a.price_foreign, "USD")} or ${money(a.price_local, "LKR")}`,
      })}
    />
  );
}
