"use client";
/* eslint-disable @next/next/no-img-element */
import { useState, type ReactNode } from "react";
import toast from "react-hot-toast";
import { photoUrl } from "@/lib/config";
import type { FieldSpec, Values } from "@/lib/fields";
import { api, message, useLoad } from "@/lib/session";
import { Editor } from "./Editor";
import { Loaded, Sheet, Tag, Title, useConfirm } from "./ui";

interface Row {
  title: string;
  detail?: ReactNode;
  image?: string;
  /** Shown when the item is not live on the site. */
  hidden?: string;
}

/** List, add, edit and delete for one kind of content. */
export function Crud<T extends { id: string }>({ title, noun, path, fields, blank, row, empty }: {
  title: string;
  noun: string;
  path: string;
  fields: FieldSpec[];
  blank: Values;
  row: (item: T) => Row;
  empty: string;
}) {
  const list = useLoad<T[]>(path);
  const confirm = useConfirm();
  const [editing, setEditing] = useState<T | "new" | null>(null);

  async function save(values: Values) {
    if (editing === "new") await api(path, { body: values });
    else await api(`${path}/${editing!.id}`, { method: "PATCH", body: values });
    toast.success("Saved. The website is updated.");
    setEditing(null);
    list.reload();
  }
  async function remove(item: T) {
    const name = row(item).title;
    const yes = await confirm({ title: `Delete this ${noun}?`, text: `${name} will be removed for good.`, action: "Delete", danger: true });
    if (yes === null) return;
    try {
      await api(`${path}/${item.id}`, { method: "DELETE" });
      toast.success("Deleted");
      list.reload();
    } catch (e) {
      toast.error(message(e));
    }
  }

  return (
    <>
      <Title
        action={
          <button type="button" className="btn btn-main" onClick={() => setEditing("new")}>
            Add {noun}
          </button>
        }
      >
        {title}
      </Title>
      <Loaded {...list} />
      {list.data?.length === 0 && <p className="text-lg">{empty}</p>}
      <ul className="space-y-2">
        {list.data?.map((item) => {
          const r = row(item);
          return (
            <li key={item.id} className="panel flex flex-wrap items-center gap-x-4 gap-y-2">
              {r.image && <img src={photoUrl(r.image)} alt="" loading="lazy" className="size-16 shrink-0 object-cover" />}
              <div className="min-w-0 flex-1 basis-48">
                <p className="font-bold break-words">
                  {r.title} {r.hidden && <Tag>{r.hidden}</Tag>}
                </p>
                {r.detail && <p className="text-sm text-moss">{r.detail}</p>}
              </div>
              <div className="flex gap-2">
                <button type="button" className="btn btn-line" aria-label={`Edit ${r.title}`} onClick={() => setEditing(item)}>
                  Edit
                </button>
                <button type="button" className="btn text-vest hover:bg-reed" aria-label={`Delete ${r.title}`} onClick={() => remove(item)}>
                  Delete
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      {editing && (
        <Sheet title={editing === "new" ? `Add ${noun}` : `Edit ${noun}`} onClose={() => setEditing(null)}>
          <Editor fields={fields} initial={editing === "new" ? blank : (editing as unknown as Values)} onSave={save} />
        </Sheet>
      )}
    </>
  );
}
