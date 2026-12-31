"use client";
/* eslint-disable @next/next/no-img-element -- small previews of photos the site serves */
import { Trash2 } from "lucide-react";
import { useId, useState } from "react";
import { photoUrl } from "@/lib/config";
import { api, message, useLoad } from "@/lib/session";
import type { Media } from "@/lib/types";
import { Loaded, Notice, Sheet } from "./ui";

export async function upload(file: File, folder: string, alt = ""): Promise<Media> {
  const body = new FormData();
  body.append("file", file);
  body.append("folder", folder);
  body.append("alt", alt);
  return api<Media>("/admin/media", { body });
}

function Library({ onPick, onClose }: { onPick: (m: Media) => void; onClose: () => void }) {
  const media = useLoad<Media[]>("/admin/media");
  return (
    <Sheet title="Choose a photo" onClose={onClose}>
      <Loaded {...media} />
      {media.data?.length === 0 && <p>No photos yet. Upload one first.</p>}
      <ul className="grid grid-cols-3 gap-1.5 sm:grid-cols-4">
        {media.data?.map((m) => (
          <li key={m.id}>
            <button type="button" className="block w-full" aria-label={`Use ${m.alt || m.caption || "photo"}`} onClick={() => onPick(m)}>
              <img src={photoUrl(m.url)} alt="" loading="lazy" className="aspect-square w-full object-cover" />
            </button>
          </li>
        ))}
      </ul>
    </Sheet>
  );
}

function Picker({ folder, onPick }: { folder: string; onPick: (m: { url: string; alt: string }) => void }) {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <label
          htmlFor={id}
          className="btn btn-line cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-river"
        >
          {busy ? "Uploading…" : "Upload a photo"}
          <input
            id={id}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            disabled={busy}
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              setBusy(true);
              setError("");
              try {
                onPick(await upload(file, folder));
              } catch (x) {
                setError(message(x));
              } finally {
                setBusy(false);
              }
            }}
          />
        </label>
        <button type="button" className="btn btn-line" onClick={() => setOpen(true)}>
          Choose from photos
        </button>
      </div>
      {error && (
        <div className="mt-2">
          <Notice>{error}</Notice>
        </div>
      )}
      {open && (
        <Library
          onClose={() => setOpen(false)}
          onPick={(m) => {
            onPick(m);
            setOpen(false);
          }}
        />
      )}
    </div>
  );
}

export function ImageField({ label, hint, folder, value, onChange }: {
  label: string;
  hint?: string;
  folder: string;
  value: string;
  onChange: (url: string) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-1 font-bold">{label}</legend>
      {value && (
        <div className="mb-2 flex items-end gap-2">
          <img src={photoUrl(value)} alt="" className="h-32 max-w-[75%] object-cover" />
          <button type="button" className="icon-btn" aria-label={`Remove ${label.toLowerCase()}`} onClick={() => onChange("")}>
            <Trash2 size={18} aria-hidden="true" />
          </button>
        </div>
      )}
      <Picker folder={folder} onPick={(m) => onChange(m.url)} />
      {hint && <p className="mt-1 text-sm text-moss">{hint}</p>}
    </fieldset>
  );
}

export function ImagesField({ label, folder, value, onChange }: {
  label: string;
  folder: string;
  value: { url: string; alt: string }[];
  onChange: (v: { url: string; alt: string }[]) => void;
}) {
  return (
    <fieldset className="space-y-3">
      <legend className="mb-1 font-bold">{label}</legend>
      {value.map((img, i) => (
        <div key={img.url} className="flex items-center gap-2">
          <img src={photoUrl(img.url)} alt="" className="size-20 shrink-0 object-cover" />
          <div className="min-w-0 flex-1">
            <input
              className="field"
              aria-label={`Describe photo ${i + 1}`}
              placeholder="What the photo shows"
              maxLength={200}
              value={img.alt}
              onChange={(e) => onChange(value.map((x, n) => (n === i ? { ...x, alt: e.target.value } : x)))}
            />
            {i > 0 && (
              <button type="button" className="link min-h-11 text-sm" onClick={() => onChange([img, ...value.filter((_, n) => n !== i)])}>
                Use as main photo
              </button>
            )}
          </div>
          <button type="button" className="icon-btn" aria-label={`Remove photo ${i + 1}`} onClick={() => onChange(value.filter((_, n) => n !== i))}>
            <Trash2 size={18} aria-hidden="true" />
          </button>
        </div>
      ))}
      <Picker
        folder={folder}
        onPick={(m) => value.some((x) => x.url === m.url) || onChange([...value, { url: m.url, alt: m.alt }])}
      />
    </fieldset>
  );
}
