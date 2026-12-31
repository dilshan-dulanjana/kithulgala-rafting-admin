/** One description per form field; the editor draws the inputs and converts values from it. */
interface Base {
  name: string;
  label: string;
  hint?: string;
  required?: boolean;
}
export type FieldSpec = Base &
  (
    | { kind: "text" | "url" | "date"; max?: number }
    | { kind: "textarea"; max?: number }
    | { kind: "number"; min?: number; max?: number; step?: number }
    | { kind: "money"; unit: string }
    | { kind: "select"; options: [string, string][] }
    | { kind: "toggle" }
    | { kind: "lines"; placeholder?: string }
    | { kind: "rich" }
    | { kind: "image"; folder: string }
    | { kind: "images"; folder: string }
    | { kind: "prices" }
    | { kind: "checks"; options: [string, string][]; empty: string }
    | { kind: "items"; max: number }
  );

export type Values = Record<string, unknown>;

export const lines = (text: string) =>
  text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

/** What the API should receive: only the fields on the form, blank numbers as zero. */
export function payload(fields: FieldSpec[], values: Values): Values {
  return Object.fromEntries(
    fields.map((f) => {
      const v = values[f.name];
      if (f.kind === "number") return [f.name, Number(v || 0)];
      if (f.kind === "lines") return [f.name, typeof v === "string" ? lines(v) : (v ?? [])];
      if (f.kind === "date") return [f.name, String(v ?? "").slice(0, 10)];
      if (f.kind === "items") return [f.name, ((v as { title: string }[]) ?? []).filter((i) => i.title.trim())];
      return [f.name, v];
    }),
  );
}
