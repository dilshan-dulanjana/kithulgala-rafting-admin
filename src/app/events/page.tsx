"use client";
import { Crud } from "@/components/Crud";
import type { FieldSpec } from "@/lib/fields";
import { day, today } from "@/lib/format";
import { useLoad } from "@/lib/session";

interface Offer {
  id: string;
  title: string;
  banner: string;
  start_date: string;
  end_date: string;
  promo_code: string;
  status: string;
  show_on_home: boolean;
}

export default function OffersPage() {
  const packages = useLoad<{ id: string; title: string }[]>("/admin/packages");
  const fields: FieldSpec[] = [
    { name: "title", label: "Name", kind: "text", max: 160, required: true },
    { name: "status", label: "Status", kind: "select", options: [["ACTIVE", "Running"], ["INACTIVE", "Paused"], ["ARCHIVED", "Archived"]] },
    { name: "show_on_home", label: "Show on the home page", kind: "toggle" },
    { name: "description", label: "Description", kind: "textarea", max: 3000 },
    { name: "banner", label: "Photo", kind: "image", folder: "events" },
    { name: "start_date", label: "First trip date", kind: "date", required: true },
    { name: "end_date", label: "Last trip date", kind: "date", required: true, hint: "The offer is for trips between these dates." },
    { name: "promo_code", label: "Promo code", kind: "text", max: 30, hint: "Customers type this when booking. Leave empty for an event with no discount." },
    { name: "discount_type", label: "Discount type", kind: "select", options: [["PERCENT", "Percent off"], ["FIXED", "Rupees off the total"]] },
    { name: "discount_value", label: "Discount", kind: "number", min: 0, step: 0.01, hint: "10 means 10% or Rs 10. Visitors paying in dollars get the same value." },
    {
      name: "package_ids",
      label: "Packages in this offer",
      kind: "checks",
      options: (packages.data ?? []).map((p) => [p.id, p.title]),
      empty: "None ticked: the code works for every trip.",
    },
  ];
  return (
    <Crud<Offer>
      title="Offers"
      noun="offer"
      path="/admin/events"
      fields={fields}
      blank={{ status: "ACTIVE", show_on_home: true, start_date: today(), end_date: "", discount_type: "PERCENT", discount_value: 0, package_ids: [], banner: "", promo_code: "", description: "" }}
      empty="No offers yet. Add an event or a promo code."
      row={(e) => ({
        title: e.title,
        image: e.banner,
        hidden: e.end_date.slice(0, 10) < today() ? "Ended" : e.status === "ACTIVE" ? (e.show_on_home ? undefined : "Not on home page") : "Paused",
        detail: `${day(e.start_date)} to ${day(e.end_date)}${e.promo_code ? `, code ${e.promo_code}` : ""}`,
      })}
    />
  );
}
