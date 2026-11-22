"use client";
import React, { useEffect, useState, useCallback } from "react";
import AppShell from "@/components/AppShell";
import { adminApi, type MediaItem } from "@/lib/api";
import { Upload, Link as LinkIcon, Trash2, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

const FOLDERS = ["", "gallery", "packages", "hero", "blog", "general"];

export default function MediaPage() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [folder, setFolder] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await adminApi.media.list(folder || undefined));
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to load media");
    } finally {
      setLoading(false);
    }
  }, [folder]);

  useEffect(() => {
    load();
  }, [load]);

  const onUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;
    setUploading(true);
    try {
      for (const f of Array.from(files)) {
        await adminApi.media.uploadFile(f, folder || "gallery");
      }
      toast.success("Uploaded!");
      await load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const addByUrl = async () => {
    const url = window.prompt("Paste public image URL:");
    if (!url) return;
    const alt = window.prompt("Short photo description (optional):") ?? "";
    try {
      await adminApi.media.addUrl(url.trim(), folder || "gallery", alt);
      toast.success("Image added to gallery!");
      await load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not add URL");
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm("Delete this photo?")) return;
    try {
      await adminApi.media.delete(id);
      setItems((prev) => prev.filter((x) => x.id !== id));
      toast.success("Photo deleted");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    }
  };

  return (
    <AppShell>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="font-display text-2xl font-bold text-cream">Gallery & Media</h1>
            <p className="text-cream/55 text-xs">Upload photos directly from your phone camera or gallery</p>
          </div>
          <div className="flex gap-2">
            <button onClick={addByUrl} className="btn-secondary text-xs px-3">
              <LinkIcon className="w-4 h-4" /> Add URL
            </button>
            <label className="btn-primary text-xs px-3.5 cursor-pointer">
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              {uploading ? "Uploading..." : "Upload"}
              <input type="file" accept="image/*" multiple onChange={onUpload} className="hidden" />
            </label>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {FOLDERS.map((f) => (
            <button
              key={f || "ALL"}
              onClick={() => setFolder(f)}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold capitalize cursor-pointer ${
                folder === f
                  ? "bg-sun-yellow text-charcoal"
                  : "bg-white/5 text-cream/65 border border-white/10"
              }`}
            >
              {f || "All"}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="py-16 flex justify-center">
            <Loader2 className="w-7 h-7 text-sun-yellow animate-spin" />
          </div>
        ) : items.length === 0 ? (
          <div className="glass-card p-10 text-center text-cream/45 text-sm">
            No photos yet. Tap Upload or Add URL to populate your landing page gallery.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {items.map((img) => (
              <div key={img.id} className="relative group aspect-square rounded-xl overflow-hidden border border-white/10 bg-charcoal">
                <img src={img.url} alt={img.alt} className="w-full h-full object-cover" />
                <button
                  onClick={() => remove(img.id)}
                  className="absolute top-2 right-2 w-8 h-8 rounded-lg bg-red-600/90 text-white flex items-center justify-center"
                  aria-label="Delete photo"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 px-2 py-1.5 text-[11px] text-cream/85 truncate">
                  {img.folder} · {img.alt || "Photo"}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
