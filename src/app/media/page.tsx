"use client";
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import toast from "react-hot-toast";
import { Editor } from "@/components/Editor";
import { upload } from "@/components/ImageField";
import { Loaded, Sheet, Title, useConfirm } from "@/components/ui";
import { photoUrl } from "@/lib/config";
import type { Values } from "@/lib/fields";
import { api, message, useLoad } from "@/lib/session";
import type { Media } from "@/lib/types";

const FOLDERS: [string, string][] = [
  ["gallery", "Website gallery"],
  ["hero", "Top of the home page"],
  ["packages", "Packages"],
  ["activities", "Activities"],
  ["events", "Offers"],
  ["blog", "Stories"],
  ["general", "Other"],
];

export default function PhotosPage() {
  const confirm = useConfirm();
  const [folder, setFolder] = useState("gallery");
  const [progress, setProgress] = useState("");
  const [editing, setEditing] = useState<Media | null>(null);
  const list = useLoad<Media[]>(`/admin/media?folder=${folder}`);

  async function add(files: File[]) {
    let done = 0;
    // One at a time: a phone on mobile data copes better, and a failure names its file.
    for (const file of files) {
      setProgress(`Uploading ${done + 1} of ${files.length}…`);
      try {
        await upload(file, folder);
        done++;
      } catch (e) {
        toast.error(`${file.name}: ${message(e)}`);
      }
    }
    setProgress("");
    if (done) toast.success(`${done} ${done === 1 ? "photo" : "photos"} added`);
    list.reload();
  }

  return (
    <>
      <Title
        action={
          <label className="btn btn-main cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-river">
            {progress || "Upload photos"}
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              disabled={!!progress}
              onChange={(e) => {
                const files = [...(e.target.files ?? [])];
                e.target.value = "";
                void add(files);
              }}
            />
          </label>
        }
      >
        Photos
      </Title>
      <select aria-label="Folder" className="field mb-2 sm:max-w-xs" value={folder} onChange={(e) => setFolder(e.target.value)}>
        {FOLDERS.map(([v, text]) => (
          <option key={v} value={v}>
            {text}
          </option>
        ))}
      </select>
      <p className="mb-4 text-sm text-moss">
        {folder === "gallery" ? "These appear on the home page." : "Pick these when you edit a page."} JPG, PNG or WebP, up to 10 MB each.
      </p>
      <Loaded {...list} />
      {list.data?.length === 0 && <p className="text-lg">No photos here yet.</p>}
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {list.data?.map((m) => (
          <li key={m.id}>
            <button type="button" className="block w-full bg-foam text-left" onClick={() => setEditing(m)} aria-label={`Edit photo: ${m.alt || "no description"}`}>
              <img src={photoUrl(m.url)} alt="" loading="lazy" className="aspect-square w-full object-cover" />
              <span className={`block truncate p-2 text-sm ${m.alt ? "" : "font-bold text-vest"}`}>{m.alt || "Add a description"}</span>
            </button>
          </li>
        ))}
      </ul>
      {editing && (
        <Sheet title="Photo" onClose={() => setEditing(null)}>
          <img src={photoUrl(editing.url)} alt="" className="mb-5 max-h-64 w-full bg-mist object-contain" />
          <Editor
            initial={editing as unknown as Values}
            fields={[
              { name: "alt", label: "What the photo shows", kind: "text", max: 200, hint: "Read aloud to blind visitors and used by Google." },
              { name: "caption", label: "Caption", kind: "text", max: 300 },
              { name: "folder", label: "Folder", kind: "select", options: FOLDERS },
              { name: "order", label: "Position", kind: "number", hint: "Lower numbers come first." },
            ]}
            onSave={async (body) => {
              await api(`/admin/media/${editing.id}`, { method: "PATCH", body });
              toast.success("Saved");
              setEditing(null);
              list.reload();
            }}
          />
          <button
            type="button"
            className="btn mt-4 text-vest hover:bg-reed"
            onClick={async () => {
              const text = "It will also disappear from any page that uses it.";
              if ((await confirm({ title: "Delete this photo?", text, action: "Delete", danger: true })) === null) return;
              try {
                await api(`/admin/media/${editing.id}`, { method: "DELETE" });
                setEditing(null);
                list.reload();
              } catch (e) {
                toast.error(message(e));
              }
            }}
          >
            Delete photo
          </button>
        </Sheet>
      )}
    </>
  );
}
