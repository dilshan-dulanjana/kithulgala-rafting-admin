"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { Editor } from "@/components/Editor";
import { Loaded, Sheet, Tag, Title } from "@/components/ui";
import type { FieldSpec, Values } from "@/lib/fields";
import { manageableRoles, ROLE_NAMES } from "@/lib/roles";
import { api, useLoad, useSession } from "@/lib/session";
import type { Staff } from "@/lib/types";

const PASSWORD_HINT = "12 characters or more. Give it to them in person or by phone.";

export default function StaffPage() {
  const { user } = useSession();
  const list = useLoad<Staff[]>("/admin/users");
  const [editing, setEditing] = useState<Staff | "new" | null>(null);
  if (!user) return null;
  const role: FieldSpec = {
    name: "role",
    label: "Role",
    kind: "select",
    options: manageableRoles(user.role).map((r) => [r, ROLE_NAMES[r]]),
    hint: "Content editors change the website. Booking agents handle bookings. Admins do both, plus settings and staff.",
  };
  const fields: FieldSpec[] =
    editing === "new"
      ? [
          { name: "name", label: "Name", kind: "text", max: 120, required: true },
          { name: "email", label: "Email", kind: "text", required: true },
          { name: "password", label: "First password", kind: "text", max: 128, required: true, hint: PASSWORD_HINT },
          role,
        ]
      : [
          { name: "name", label: "Name", kind: "text", max: 120, required: true },
          role,
          { name: "status", label: "Access", kind: "select", options: [["ACTIVE", "Can sign in"], ["SUSPENDED", "Blocked"]] },
          { name: "password", label: "New password", kind: "text", max: 128, hint: `Leave empty to keep the current one. ${PASSWORD_HINT}` },
          ...(editing?.mfa_enabled
            ? [{ name: "reset_mfa", label: "Turn off their sign-in code (lost phone)", kind: "toggle" } as FieldSpec]
            : []),
        ];
  async function save(values: Values) {
    if (editing === "new") await api("/admin/users", { body: values });
    else await api(`/admin/users/${editing!.id}`, { method: "PATCH", body: { ...values, password: values.password || undefined } });
    toast.success("Saved");
    setEditing(null);
    list.reload();
  }
  return (
    <>
      <Title
        action={
          <button type="button" className="btn btn-main" onClick={() => setEditing("new")}>
            Add staff
          </button>
        }
      >
        Staff
      </Title>
      <Loaded {...list} />
      <ul className="space-y-2">
        {list.data?.map((s) => (
          <li key={s.id} className="panel flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="font-bold">
                {s.name} {s.status === "SUSPENDED" && <Tag className="bg-vest text-foam">Blocked</Tag>}
              </p>
              <p className="text-sm break-all text-moss">{s.email}</p>
              <p className="text-sm text-moss">
                {ROLE_NAMES[s.role]}, sign-in code {s.mfa_enabled ? "on" : "off"}
              </p>
            </div>
            {s.id !== user.id && (
              <button type="button" className="btn btn-line" aria-label={`Edit ${s.name}`} onClick={() => setEditing(s)}>
                Edit
              </button>
            )}
          </li>
        ))}
      </ul>
      {editing && (
        <Sheet title={editing === "new" ? "Add staff" : editing.name} onClose={() => setEditing(null)}>
          <Editor fields={fields} initial={editing === "new" ? { role: "BOOKING_AGENT" } : { ...editing, password: "", reset_mfa: false }} onSave={save} />
        </Sheet>
      )}
    </>
  );
}
