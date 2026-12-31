"use client";
import { useState } from "react";
import { Loaded, Title } from "@/components/ui";
import { moment } from "@/lib/format";
import { useLoad } from "@/lib/session";
import type { AuditEntry, Page } from "@/lib/types";

/** "UPDATE_SECTION" -> "Update section" */
const words = (action: string) => action.charAt(0) + action.slice(1).toLowerCase().replaceAll("_", " ");

export default function ActivityLogPage() {
  const [page, setPage] = useState(1);
  const log = useLoad<Page<AuditEntry>>(`/admin/audit-logs?page=${page}`);
  const pages = Math.max(1, Math.ceil((log.data?.total ?? 0) / (log.data?.page_size ?? 50)));
  return (
    <>
      <Title>Activity log</Title>
      <p className="mb-4">Every change to bookings, content and accounts. Nobody can edit this list.</p>
      <Loaded {...log} />
      <ul className="divide-y divide-reed bg-foam">
        {log.data?.items.map((e) => (
          <li key={e.id} className="flex flex-wrap justify-between gap-x-4 px-4 py-3">
            <span>
              <strong>{words(e.action)}</strong>
              {typeof e.metadata.reference === "string" && ` ${e.metadata.reference}`} by{" "}
              {e.actor_name || (e.actor_type === "customer" ? "a customer" : e.actor_type === "system" ? "the system" : "a removed account")}
            </span>
            <time dateTime={e.timestamp} className="text-sm text-moss">
              {moment(e.timestamp)}
            </time>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex items-center justify-between">
        <button type="button" className="btn btn-line" disabled={page <= 1} onClick={() => setPage(page - 1)}>
          Newer
        </button>
        <span>
          Page {page} of {pages}
        </span>
        <button type="button" className="btn btn-line" disabled={page >= pages} onClick={() => setPage(page + 1)}>
          Older
        </button>
      </div>
    </>
  );
}
