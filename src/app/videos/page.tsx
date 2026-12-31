"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { Editor } from "@/components/Editor";
import { Loaded, Sheet, Title, useConfirm } from "@/components/ui";
import { api, message, useLoad } from "@/lib/session";

interface Video {
  id: string;
  title: string;
  youtube_url: string;
}

export default function VideosPage() {
  const list = useLoad<Video[]>("/admin/videos");
  const confirm = useConfirm();
  const [adding, setAdding] = useState(false);
  return (
    <>
      <Title
        action={
          <button type="button" className="btn btn-main" onClick={() => setAdding(true)}>
            Add video
          </button>
        }
      >
        Videos
      </Title>
      <Loaded {...list} />
      {list.data?.length === 0 && <p className="text-lg">No videos yet. Add a YouTube link.</p>}
      <ul className="space-y-2">
        {list.data?.map((v) => (
          <li key={v.id} className="panel flex flex-wrap items-center justify-between gap-2">
            <a href={v.youtube_url} target="_blank" rel="noreferrer" className="link">
              {v.title}
            </a>
            <button
              type="button"
              className="btn text-vest hover:bg-reed"
              aria-label={`Delete ${v.title}`}
              onClick={async () => {
                if ((await confirm({ title: "Delete this video?", text: v.title, action: "Delete", danger: true })) === null) return;
                try {
                  await api(`/admin/videos/${v.id}`, { method: "DELETE" });
                  list.reload();
                } catch (e) {
                  toast.error(message(e));
                }
              }}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
      {adding && (
        <Sheet title="Add video" onClose={() => setAdding(false)}>
          <Editor
            initial={{}}
            fields={[
              { name: "title", label: "Title", kind: "text", max: 160, required: true },
              { name: "youtube_url", label: "YouTube link", kind: "url", required: true },
            ]}
            onSave={async (body) => {
              await api("/admin/videos", { body });
              toast.success("Added");
              setAdding(false);
              list.reload();
            }}
          />
        </Sheet>
      )}
    </>
  );
}
