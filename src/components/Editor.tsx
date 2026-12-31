"use client";
import { Bold, Heading, Link2, List, Trash2, type LucideIcon } from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { payload, type FieldSpec, type Values } from "@/lib/fields";
import { toMajor, toMinor } from "@/lib/format";
import { message } from "@/lib/session";
import { ImageField, ImagesField } from "./ImageField";
import { Field, Notice } from "./ui";

/** Keeps the text being typed, so "4." or "" is not rewritten under the cursor. */
function MoneyInput({ label, hint, value, required, onChange }: {
  label: string;
  hint?: string;
  value: number;
  required?: boolean;
  onChange: (minor: number) => void;
}) {
  const [text, setText] = useState(toMajor(value));
  return (
    <Field
      label={label}
      hint={hint}
      required={required}
      inputMode="decimal"
      pattern="\d+(\.\d{1,2})?"
      title="A price, like 4500 or 35.50"
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        if (/^\d*(\.\d{0,2})?$/.test(e.target.value)) onChange(toMinor(e.target.value));
      }}
    />
  );
}

const TOOLS: [string, LucideIcon, string, string?][] = [
  ["Heading", Heading, "formatBlock", "h2"],
  ["Bold", Bold, "bold"],
  ["List", List, "insertUnorderedList"],
  ["Link", Link2, "createLink"],
];

function RichInput({ label, value, onChange }: { label: string; value: string; onChange: (html: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const id = useId();
  useEffect(() => {
    // Set once: writing it on every keystroke would move the cursor. The API sanitises what it stores.
    if (box.current) box.current.innerHTML = value;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const run = (command: string, argument?: string) => {
    box.current?.focus();
    document.execCommand(command, false, argument);
    onChange(box.current?.innerHTML ?? "");
  };
  const link = () => {
    const picked = window.getSelection()?.toString().trim() ?? "";
    if (/^https:\/\/\S+$/.test(picked)) run("createLink", picked);
  };
  return (
    <div>
      <p id={id} className="mb-1 font-bold">
        {label}
      </p>
      <div className="rounded-md border-2 border-reed focus-within:border-river">
        <div className="flex border-b border-reed" role="toolbar" aria-label={`${label} formatting`}>
          {TOOLS.map(([name, Icon, command, argument]) => (
            <button
              key={name}
              type="button"
              aria-label={name}
              className="icon-btn"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => (command === "createLink" ? link() : run(command, argument))}
            >
              <Icon size={18} aria-hidden="true" />
            </button>
          ))}
        </div>
        <div
          ref={box}
          role="textbox"
          aria-multiline="true"
          aria-labelledby={id}
          contentEditable
          suppressContentEditableWarning
          className="rich min-h-40 p-3 outline-none"
          onInput={(e) => onChange(e.currentTarget.innerHTML)}
          onPaste={(e) => {
            e.preventDefault(); // plain text only: pasted Word styling breaks the site's design
            document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
          }}
        />
      </div>
      <p className="mt-1 text-sm text-moss">To add a link, paste an address starting with https://, select it, then press Link.</p>
    </div>
  );
}

interface Price {
  audience: "LOCAL" | "FOREIGN";
  age_group: "ADULT" | "CHILD";
  currency: string;
  amount: number;
}
function PricesInput({ value, onChange }: { value: Price[]; onChange: (p: Price[]) => void }) {
  const rows: [Price["audience"], Price["age_group"], string][] = [
    ["FOREIGN", "ADULT", "Visitor, adult (USD)"],
    ["LOCAL", "ADULT", "Sri Lankan, adult (Rs)"],
    ["FOREIGN", "CHILD", "Visitor, child (USD)"],
    ["LOCAL", "CHILD", "Sri Lankan, child (Rs)"],
  ];
  return (
    <fieldset>
      <legend className="mb-2 font-bold">Price per person</legend>
      <div className="grid gap-4 sm:grid-cols-2">
        {rows.map(([audience, age_group, label]) => (
          <MoneyInput
            key={label}
            label={label}
            required={age_group === "ADULT"}
            value={value.find((p) => p.audience === audience && p.age_group === age_group)?.amount ?? 0}
            onChange={(amount) =>
              onChange([
                ...value.filter((p) => p.audience !== audience || p.age_group !== age_group),
                ...(amount ? [{ audience, age_group, amount, currency: audience === "LOCAL" ? "LKR" : "USD" }] : []),
              ])
            }
          />
        ))}
      </div>
      <p className="mt-1 text-sm text-moss">Leave a child price empty to charge children the adult price.</p>
    </fieldset>
  );
}

interface Item {
  title: string;
  description: string;
}
function ItemsInput({ label, value, max, onChange }: { label: string; value: Item[]; max: number; onChange: (v: Item[]) => void }) {
  const set = (i: number, change: Partial<Item>) => onChange(value.map((x, n) => (n === i ? { ...x, ...change } : x)));
  return (
    <fieldset className="space-y-3">
      <legend className="mb-1 font-bold">{label}</legend>
      {value.map((item, i) => (
        <div key={i} className="flex gap-2 border-l-4 border-reed pl-3">
          <div className="flex-1 space-y-2">
            <input aria-label={`Title ${i + 1}`} className="field" maxLength={80} value={item.title} onChange={(e) => set(i, { title: e.target.value })} />
            <textarea aria-label={`Text ${i + 1}`} className="field" rows={2} maxLength={300} value={item.description} onChange={(e) => set(i, { description: e.target.value })} />
          </div>
          <button type="button" aria-label={`Remove ${item.title || `item ${i + 1}`}`} className="icon-btn" onClick={() => onChange(value.filter((_, n) => n !== i))}>
            <Trash2 size={18} aria-hidden="true" />
          </button>
        </div>
      ))}
      {value.length < max && (
        <button type="button" className="btn btn-line" onClick={() => onChange([...value, { title: "", description: "" }])}>
          Add another
        </button>
      )}
    </fieldset>
  );
}

function Input({ field: f, value, onChange }: { field: FieldSpec; value: unknown; onChange: (v: unknown) => void }) {
  const id = useId();
  const label = (
    <label htmlFor={id} className="mb-1 block font-bold">
      {f.label}
    </label>
  );
  const hint = f.hint && <p className="mt-1 text-sm text-moss">{f.hint}</p>;
  switch (f.kind) {
    case "text":
    case "url":
    case "date":
      return (
        <Field
          label={f.label}
          hint={f.hint}
          required={f.required}
          maxLength={f.max}
          type={f.kind === "date" ? "date" : "text"}
          inputMode={f.kind === "url" ? "url" : undefined}
          value={f.kind === "date" ? String(value ?? "").slice(0, 10) : String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    case "number":
      return (
        <Field
          label={f.label}
          hint={f.hint}
          required={f.required}
          type="number"
          inputMode="decimal"
          min={f.min}
          max={f.max}
          step={f.step ?? 1}
          value={String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    case "money":
      return <MoneyInput label={`${f.label} (${f.unit})`} hint={f.hint} required={f.required} value={Number(value ?? 0)} onChange={onChange} />;
    case "textarea":
    case "lines":
      return (
        <div>
          {label}
          <textarea
            id={id}
            className="field"
            rows={4}
            required={f.required}
            maxLength={f.kind === "textarea" ? f.max : undefined}
            placeholder={f.kind === "lines" ? f.placeholder : undefined}
            value={Array.isArray(value) ? value.join("\n") : String(value ?? "")}
            onChange={(e) => onChange(e.target.value)}
          />
          {hint ?? (f.kind === "lines" && <p className="mt-1 text-sm text-moss">One per line.</p>)}
        </div>
      );
    case "select":
      return (
        <div>
          {label}
          <select id={id} className="field" value={String(value ?? "")} onChange={(e) => onChange(e.target.value)}>
            {f.options.map(([v, text]) => (
              <option key={v} value={v}>
                {text}
              </option>
            ))}
          </select>
          {hint}
        </div>
      );
    case "toggle":
      return (
        <label className="flex min-h-11 cursor-pointer items-center gap-3 font-bold">
          <input type="checkbox" className="size-6 accent-river" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
          {f.label}
        </label>
      );
    case "rich":
      return <RichInput label={f.label} value={String(value ?? "")} onChange={onChange} />;
    case "image":
      return <ImageField label={f.label} hint={f.hint} folder={f.folder} value={String(value ?? "")} onChange={onChange} />;
    case "images":
      return <ImagesField label={f.label} folder={f.folder} value={(value as { url: string; alt: string }[]) ?? []} onChange={onChange} />;
    case "prices":
      return <PricesInput value={(value as Price[]) ?? []} onChange={onChange} />;
    case "items":
      return <ItemsInput label={f.label} max={f.max} value={(value as Item[]) ?? []} onChange={onChange} />;
    case "checks": {
      const chosen = (value as string[]) ?? [];
      return (
        <fieldset>
          <legend className="font-bold">{f.label}</legend>
          {f.options.map(([v, text]) => (
            <label key={v} className="flex min-h-11 cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                className="size-6 accent-river"
                checked={chosen.includes(v)}
                onChange={(e) => onChange(e.target.checked ? [...chosen, v] : chosen.filter((x) => x !== v))}
              />
              {text}
            </label>
          ))}
          <p className="text-sm text-moss">{chosen.length ? "" : f.empty}</p>
        </fieldset>
      );
    }
  }
}

export function Editor({ fields, initial, action = "Save", onSave }: {
  fields: FieldSpec[];
  initial: Values;
  action?: string;
  onSave: (values: Values) => Promise<void>;
}) {
  const [values, setValues] = useState(initial);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await onSave(payload(fields, values));
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className="space-y-5">
      {fields.map((f) => (
        <Input key={f.name} field={f} value={values[f.name]} onChange={(v) => setValues((all) => ({ ...all, [f.name]: v }))} />
      ))}
      {error && <Notice>{error}</Notice>}
      <button type="submit" disabled={busy} className="btn btn-main w-full sm:w-auto sm:min-w-40">
        {busy ? "Saving…" : action}
      </button>
    </form>
  );
}
