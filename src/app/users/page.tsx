"use client";
import React, { useEffect, useState, useCallback } from "react";
import AppShell from "@/components/AppShell";
import { adminApi, type AdminUser, type UserRole } from "@/lib/api";
import { Plus, Loader2, Save, X } from "lucide-react";
import toast from "react-hot-toast";

const ROLES: UserRole[] = ["SUPER_ADMIN", "ADMIN", "CONTENT_EDITOR", "BOOKING_AGENT"];

export default function UsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "CONTENT_EDITOR" as UserRole });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setUsers(await adminApi.users.list());
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to load users");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminApi.users.create(form);
      toast.success("Staff account created!");
      setCreating(false);
      setForm({ name: "", email: "", password: "", role: "CONTENT_EDITOR" });
      await load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to create user");
    }
  };

  const toggleStatus = async (u: AdminUser) => {
    const next = u.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    await adminApi.users.update(u.id, { status: next });
    toast.success(`User ${next.toLowerCase()}`);
    await load();
  };

  return (
    <AppShell>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-cream">Staff Users</h1>
            <p className="text-cream/55 text-xs">Manage admin logins and permissions</p>
          </div>
          <button onClick={() => setCreating(true)} className="btn-primary text-xs px-4">
            <Plus className="w-4 h-4" /> Add Staff
          </button>
        </div>

        {loading ? (
          <div className="py-16 flex justify-center"><Loader2 className="w-7 h-7 text-sun-yellow animate-spin" /></div>
        ) : (
          <div className="space-y-3">
            {users.map((u) => (
              <div key={u.id} className="glass-card p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-bold text-cream text-sm truncate">{u.name}</div>
                  <div className="text-xs text-cream/55 truncate">{u.email}</div>
                  <div className="text-[11px] text-sun-yellow mt-0.5">{u.role} · {u.status}</div>
                </div>
                <button
                  onClick={() => toggleStatus(u)}
                  className="btn-secondary text-xs py-1.5 px-3 min-h-0"
                >
                  {u.status === "ACTIVE" ? "Suspend" : "Activate"}
                </button>
              </div>
            ))}
          </div>
        )}

        {creating && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-end md:items-center justify-center p-2">
            <form onSubmit={create} className="bg-charcoal-800 border border-white/10 rounded-2xl w-full max-w-md p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-cream">Add Staff User</h2>
                <button type="button" onClick={() => setCreating(false)}><X className="w-5 h-5 text-cream/60" /></button>
              </div>
              <input required placeholder="Full Name" className="input-field text-sm" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <input required type="email" placeholder="Email Address" className="input-field text-sm" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <input required type="password" minLength={8} placeholder="Password (min 8 chars)" className="input-field text-sm" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              <select className="input-field text-sm" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}>
                {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
              <button type="submit" className="btn-primary w-full text-sm"><Save className="w-4 h-4" /> Create Account</button>
            </form>
          </div>
        )}
      </div>
    </AppShell>
  );
}
