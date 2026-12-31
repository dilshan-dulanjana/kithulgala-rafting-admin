"use client";
import toast from "react-hot-toast";
import { Editor } from "@/components/Editor";
import { Loaded, Title } from "@/components/ui";
import type { FieldSpec, Values } from "@/lib/fields";
import { api, useLoad } from "@/lib/session";

const GROUPS: { title: string; fields: FieldSpec[] }[] = [
  {
    title: "Booking rules",
    fields: [
      { name: "time_slots", label: "Departure times", kind: "lines", hint: "One per line, 24-hour clock, like 08:00 or 14:30." },
      { name: "groups_per_slot", label: "Bookings per departure", kind: "number", min: 1, max: 50, hint: "How many confirmed bookings fit in one departure." },
      { name: "min_notice_hours", label: "Notice needed, in hours", kind: "number", min: 0, max: 168 },
      { name: "cancellation_hours", label: "Free cancellation until, in hours before", kind: "number", min: 0, max: 336 },
      { name: "usd_rate", label: "Rupees per US dollar", kind: "number", min: 1, step: 0.01, hint: "Used in reports and for rupee discounts on dollar bookings." },
    ],
  },
  {
    title: "Contact",
    fields: [
      { name: "whatsapp_number", label: "WhatsApp number", kind: "text", max: 30, hint: "With country code, like +94 77 123 4567." },
      { name: "phone_number", label: "Phone number", kind: "text", max: 30 },
      { name: "email", label: "Email", kind: "text" },
      { name: "address", label: "Address", kind: "textarea", max: 300 },
      { name: "google_maps_url", label: "Google Maps link", kind: "url" },
    ],
  },
  {
    title: "Social pages",
    fields: [
      { name: "facebook_url", label: "Facebook link", kind: "url" },
      { name: "instagram_url", label: "Instagram link", kind: "url" },
      { name: "youtube_channel_url", label: "YouTube link", kind: "url" },
      { name: "tripadvisor_url", label: "Tripadvisor link", kind: "url" },
    ],
  },
  {
    title: "Google search",
    fields: [
      { name: "seo_title", label: "Title in search results", kind: "text", max: 120 },
      { name: "seo_description", label: "Description in search results", kind: "textarea", max: 320 },
    ],
  },
];

export default function SettingsPage() {
  const settings = useLoad<Values & { fx_rates: { USD: number } }>("/admin/settings");
  const data = settings.data;
  async function save({ usd_rate, ...body }: Values) {
    await api("/admin/settings", {
      method: "PUT",
      body: usd_rate === undefined ? body : { ...body, fx_rates: { ...data?.fx_rates, USD: usd_rate } },
    });
    toast.success("Saved");
    settings.reload();
  }
  return (
    <>
      <Title>Settings</Title>
      {!data && <Loaded {...settings} />}
      {data && (
        <div className="space-y-4">
          {GROUPS.map((g) => (
            <section key={g.title} className="panel">
              <h2 className="mb-4">{g.title}</h2>
              <Editor
                fields={g.fields}
                initial={{ ...data, usd_rate: data.fx_rates.USD }}
                action={`Save ${g.title.toLowerCase().replace("google", "Google")}`}
                onSave={save}
              />
            </section>
          ))}
        </div>
      )}
    </>
  );
}
