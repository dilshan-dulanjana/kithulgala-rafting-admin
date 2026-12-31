"use client";
import { X } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import type { BookingStatus } from "@/lib/types";

export function Title({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1>{children}</h1>
      {action}
    </div>
  );
}

export function Notice({ kind = "error", children }: { kind?: "error" | "info"; children: ReactNode }) {
  return (
    <div
      role={kind === "error" ? "alert" : "status"}
      className={`border-l-4 bg-foam p-4 ${kind === "error" ? "border-vest" : "border-river"}`}
    >
      {children}
    </div>
  );
}

/** Loading and error states for a list or page. */
export function Loaded({ data, error, reload }: { data: unknown; error?: string; reload: () => void }) {
  if (error)
    return (
      <Notice>
        {error}{" "}
        <button type="button" className="link" onClick={reload}>
          Try again
        </button>
      </Notice>
    );
  return data === undefined ? (
    <p role="status" className="py-10 text-moss">
      Loading…
    </p>
  ) : null;
}

export function Field({ label, hint, ...input }: { label: string; hint?: string } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-bold">
        {label}
      </label>
      <input id={id} className="field" aria-describedby={hint ? `${id}-hint` : undefined} {...input} />
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-sm text-moss">
          {hint}
        </p>
      )}
    </div>
  );
}

/** A full-height sheet on phones, a centred dialog on larger screens. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} aria-labelledby={id} onClose={(e) => e.target === ref.current && onClose()} className="sheet">
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-reed bg-foam px-5 py-3">
        <h2 id={id}>{title}</h2>
        <button type="button" aria-label="Close" className="icon-btn -mr-2" onClick={() => ref.current?.close()}>
          <X aria-hidden="true" />
        </button>
      </div>
      <div className="p-5">{children}</div>
    </dialog>
  );
}

interface Question {
  title: string;
  text?: string;
  action: string;
  danger?: boolean;
  /** Asks for a reason, which the customer will see. */
  reason?: string;
}
const ConfirmContext = createContext<(q: Question) => Promise<string | null>>(async () => null);

/** Resolves to null when dismissed, otherwise to the reason typed (or ""). */
export const useConfirm = () => useContext(ConfirmContext);

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const answer = useRef<(v: string | null) => void>(() => {});
  const [question, setQuestion] = useState<Question | null>(null);
  const [reason, setReason] = useState("");
  const ask = useCallback((q: Question) => {
    setReason("");
    setQuestion(q);
    ref.current?.showModal();
    return new Promise<string | null>((resolve) => {
      answer.current = resolve;
    });
  }, []);
  const finish = (value: string | null) => {
    answer.current(value);
    answer.current = () => {};
    ref.current?.close();
    setQuestion(null);
  };
  return (
    <ConfirmContext value={ask}>
      {children}
      <dialog ref={ref} aria-label={question?.title} onClose={() => finish(null)} className="p-6">
        {question && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              finish(reason.trim());
            }}
          >
            <h2>{question.title}</h2>
            {question.text && <p className="mt-2">{question.text}</p>}
            {question.reason && (
              <div className="mt-4">
                <Field label={question.reason} value={reason} maxLength={300} onChange={(e) => setReason(e.target.value)} />
              </div>
            )}
            <div className="mt-6 flex flex-wrap gap-2">
              <button type="submit" className={`btn ${question.danger ? "btn-danger" : "btn-main"}`}>
                {question.action}
              </button>
              <button type="button" className="btn btn-line" onClick={() => finish(null)}>
                Go back
              </button>
            </div>
          </form>
        )}
      </dialog>
    </ConfirmContext>
  );
}

const STATUS: Record<BookingStatus, [string, string]> = {
  PENDING_APPROVAL: ["Needs confirming", "bg-helmet"],
  CONFIRMED: ["Confirmed", "bg-river text-foam"],
  COMPLETED: ["Completed", "bg-reed"],
  REJECTED: ["Declined", "bg-reed"],
  CANCELLED: ["Cancelled", "bg-reed"],
  NO_SHOW: ["No-show", "bg-reed"],
  EXPIRED: ["Expired", "bg-reed"],
};
export const statusName = (s: BookingStatus) => STATUS[s]?.[0] ?? s;

export function Tag({ children, className = "bg-reed" }: { children: ReactNode; className?: string }) {
  return <span className={`inline-block rounded-sm px-2 py-0.5 text-sm font-bold ${className}`}>{children}</span>;
}
export function StatusTag({ status }: { status: BookingStatus }) {
  return <Tag className={STATUS[status]?.[1]}>{statusName(status)}</Tag>;
}
