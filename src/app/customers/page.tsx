"use client";
import { useEffect, useState } from "react";
import { Loaded, Title } from "@/components/ui";
import { moment, whatsapp } from "@/lib/format";
import { useLoad } from "@/lib/session";

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  is_local: boolean;
  country: string;
  bookings_count: number;
  created_at: string;
}

export default function CustomersPage() {
  const [text, setText] = useState("");
  const [q, setQ] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setQ(text), 300);
    return () => clearTimeout(timer);
  }, [text]);
  const list = useLoad<Customer[]>(`/admin/customers?q=${encodeURIComponent(q)}`);
  return (
    <>
      <Title>Customers</Title>
      <input type="search" aria-label="Search customers" placeholder="Name, email or phone" className="field mb-4" value={text} onChange={(e) => setText(e.target.value)} />
      <Loaded {...list} />
      {list.data?.length === 0 && <p className="text-lg">{q ? "Nobody matches." : "Nobody has signed up yet."}</p>}
      <ul className="space-y-2">
        {list.data?.map((c) => (
          <li key={c.id} className="panel flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="font-bold">{c.name}</p>
              <p className="text-sm break-all text-moss">
                {c.email}, {c.phone}
              </p>
              <p className="text-sm text-moss">
                {c.is_local ? "Sri Lanka" : c.country || "Visitor"}, {c.bookings_count} {c.bookings_count === 1 ? "booking" : "bookings"}, joined {moment(c.created_at)}
              </p>
            </div>
            {c.phone && (
              <a href={whatsapp(c.phone, `Hello ${c.name}, this is Kithulgala Rafting.`)} target="_blank" rel="noreferrer" className="btn btn-line">
                WhatsApp
              </a>
            )}
          </li>
        ))}
      </ul>
      {list.data?.length === 100 && <p className="mt-4 text-moss">Showing the newest 100. Search to find others.</p>}
    </>
  );
}
