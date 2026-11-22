"use client";
import React, { useEffect, useState, useCallback } from "react";
import AppShell from "@/components/AppShell";
import ImagePicker from "@/components/ImagePicker";
import { adminApi, type PostItem } from "@/lib/api";
import { Plus, Trash2, Loader2, Save, X } from "lucide-react";
import toast from "react-hot-toast";

export default function PostsPage() {
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    title: "",
    summary: "",
    body: "",
    cover_image: "",
    tags: "adventure, kithulgala",
    author: "Kithulgala Team",
    status: "PUBLISHED" as PostItem["status"],
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setPosts(await adminApi.posts.list());
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to load posts");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    const html = form.body
      .split("\n\n")
      .map((p) => `<p>${p.trim()}</p>`)
      .join("");
    await adminApi.posts.create({
      title: form.title,
      summary: form.summary,
      content_html: html,
      cover_image: form.cover_image,
      tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
      author: form.author,
      status: form.status,
    });
    toast.success("Post published!");
    setCreating(false);
    await load();
  };

  const remove = async (id: string) => {
    if (!window.confirm("Delete this post?")) return;
    await adminApi.posts.delete(id);
    toast.success("Deleted");
    await load();
  };

  return (
    <AppShell>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-cream">Blog Posts</h1>
            <p className="text-cream/55 text-xs">Share river stories & travel tips</p>
          </div>
          <button onClick={() => setCreating(true)} className="btn-primary text-xs px-4">
            <Plus className="w-4 h-4" /> New Post
          </button>
        </div>

        {loading ? (
          <div className="py-16 flex justify-center"><Loader2 className="w-7 h-7 text-sun-yellow animate-spin" /></div>
        ) : posts.length === 0 ? (
          <div className="glass-card p-10 text-center text-cream/45 text-sm">No blog posts yet.</div>
        ) : (
          <div className="space-y-3">
            {posts.map((p) => (
              <div key={p.id} className="glass-card p-4 flex items-start justify-between gap-3">
                <div>
                  <div className="font-bold text-cream text-sm">{p.title}</div>
                  <div className="text-xs text-cream/55 line-clamp-2 mt-0.5">{p.summary}</div>
                  <div className="text-[11px] text-leaf-green mt-1">{p.status} · {p.author}</div>
                </div>
                <button onClick={() => remove(p.id)} className="btn-danger p-2 min-h-0">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        {creating && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-end md:items-center justify-center p-2">
            <form onSubmit={create} className="bg-charcoal-800 border border-white/10 rounded-2xl w-full max-w-lg max-h-[90vh] flex flex-col">
              <div className="flex items-center justify-between p-4 border-b border-white/10">
                <h2 className="font-bold text-cream">New Blog Post</h2>
                <button type="button" onClick={() => setCreating(false)}><X className="w-5 h-5 text-cream/60" /></button>
              </div>
              <div className="p-4 overflow-y-auto space-y-3">
                <input required placeholder="Post Title" className="input-field text-sm" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                <textarea rows={2} placeholder="Short Summary" className="input-field text-sm" value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
                <textarea rows={5} placeholder="Article content..." className="input-field text-sm" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
                <input placeholder="Tags (comma separated)" className="input-field text-sm" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
                <ImagePicker label="Cover Photo" value={form.cover_image} onChange={(url) => setForm({ ...form, cover_image: url })} folder="blog" />
              </div>
              <div className="p-4 border-t border-white/10 flex justify-end gap-2">
                <button type="button" onClick={() => setCreating(false)} className="btn-secondary text-sm">Cancel</button>
                <button type="submit" className="btn-primary text-sm"><Save className="w-4 h-4" /> Publish</button>
              </div>
            </form>
          </div>
        )}
      </div>
    </AppShell>
  );
}
