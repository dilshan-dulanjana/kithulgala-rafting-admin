"use client";
import React, { useEffect, useState, useCallback } from "react";
import AppShell from "@/components/AppShell";
import { adminApi, type AdminCustomerItem } from "@/lib/api";
import { Search, MessageCircle, Phone, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

export default function CustomersPage() {
  const [items, setItems] = useState<AdminCustomerItem[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await adminApi.customers.list(q));
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to load customers");
    } finally {
      setLoading(false);
    }
  }, [q]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <AppShell>
      <div className="space-y-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-cream">Customers</h1>
          <p className="text-cream/55 text-xs">Registered accounts, booking counts, and total paid</p>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-cream/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, email, phone..."
            className="input-field pl-10 text-sm"
          />
        </div>

        {loading ? (
          <div className="py-16 flex justify-center">
            <Loader2 className="w-7 h-7 text-sun-yellow animate-spin" />
          </div>
        ) : items.length === 0 ? (
          <div className="glass-card p-10 text-center text-cream/45 text-sm">
            No registered customers yet.
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((c) => {
              const phone = c.phone.replace(/\D/g, "");
              return (
                <div key={c.id} className="glass-card p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-bold text-cream text-sm truncate">{c.name}</div>
                    <div className="text-xs text-cream/55 truncate">{c.email} · {c.phone}</div>
                    <div className="text-xs text-sun-yellow mt-0.5">
                      {c.bookings_count} booking(s) · Paid: {Math.round(c.total_spent / 100).toLocaleString()}
                    </div>
                  </div>
                  {phone && (
                    <div className="flex gap-2 flex-shrink-0">
                      <a href={`https://wa.me/${phone}`} target="_blank" rel="noopener noreferrer" className="btn-secondary p-2 min-h-0 text-leaf-green">
                        <MessageCircle className="w-4 h-4" />
                      </a>
                      <a href={`tel:${c.phone}`} className="btn-secondary p-2 min-h-0">
                        <Phone className="w-4 h-4" />
                      </a>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
