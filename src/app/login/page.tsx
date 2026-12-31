"use client";
import { useState, type FormEvent } from "react";
import { Field, Notice } from "@/components/ui";
import { message, useSession } from "@/lib/session";

export default function LoginPage() {
  const { status, login, confirmCode } = useSession();
  const [mfaToken, setMfaToken] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      if (mfaToken) await confirmCode(mfaToken, String(form.get("code")));
      else setMfaToken(await login(String(form.get("email")), String(form.get("password"))));
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="mx-auto max-w-sm px-5 py-16">
      <p className="mb-2 font-bold text-river">Kithulgala Rafting</p>
      <h1>{mfaToken ? "Enter your code" : "Staff sign in"}</h1>
      <form key={mfaToken ? "code" : "password"} onSubmit={submit} className="mt-8 space-y-5">
        {mfaToken ? (
          <Field
            label="6-digit code"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="\d{6}"
            title="The 6 digits shown in your authenticator app"
            maxLength={6}
            hint="From your authenticator app"
            required
            autoFocus
          />
        ) : (
          <>
            <Field label="Email" name="email" type="email" autoComplete="username" required />
            <Field label="Password" name="password" type="password" autoComplete="current-password" required maxLength={128} />
          </>
        )}
        {error && <Notice>{error}</Notice>}
        <button type="submit" disabled={busy || status !== "out"} className="btn btn-main w-full">
          {busy ? "One moment…" : "Sign in"}
        </button>
        {mfaToken && (
          <button type="button" className="link" onClick={() => setMfaToken(null)}>
            Use another account
          </button>
        )}
      </form>
      {!mfaToken && <p className="mt-6 text-sm text-moss">Forgot your password? Ask your Admin to set a new one.</p>}
    </div>
  );
}
