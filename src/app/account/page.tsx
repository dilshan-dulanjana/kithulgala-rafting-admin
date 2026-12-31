"use client";
/* eslint-disable @next/next/no-img-element -- a QR code drawn in the browser */
import QRCode from "qrcode";
import { useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { Field, Notice, Title } from "@/components/ui";
import { ROLE_NAMES } from "@/lib/roles";
import { api, message, useSession } from "@/lib/session";

function useSubmit(work: (form: FormData) => Promise<void>) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setError("");
    try {
      await work(new FormData(form));
      form.reset();
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  return { submit, busy, error: error && <Notice>{error}</Notice> };
}
const code = {
  name: "code",
  inputMode: "numeric",
  autoComplete: "one-time-code",
  pattern: "\\d{6}",
  title: "The 6 digits in your authenticator app",
  maxLength: 6,
  required: true,
} as const;

function SignInCode() {
  const { user, reload } = useSession();
  const [setup, setSetup] = useState<{ secret: string; qr: string } | null>(null);
  const enable = useSubmit(async (form) => {
    await api("/admin/me/mfa/enable", { body: { code: form.get("code") } });
    setSetup(null);
    toast.success("Sign-in code is on");
    await reload();
  });
  const disable = useSubmit(async (form) => {
    await api("/admin/me/mfa/disable", { body: { code: form.get("code"), password: form.get("password") } });
    toast.success("Sign-in code is off");
    await reload();
  });
  async function begin() {
    try {
      const { secret, otpauth_uri } = await api<{ secret: string; otpauth_uri: string }>("/admin/me/mfa/setup", { method: "POST" });
      setSetup({ secret, qr: await QRCode.toDataURL(otpauth_uri, { width: 220, margin: 1 }) });
    } catch (e) {
      toast.error(message(e));
    }
  }
  if (user?.mfa_enabled)
    return (
      <form onSubmit={disable.submit} className="max-w-sm space-y-4">
        <p>On. You enter a code from your phone each time you sign in.</p>
        <Field label="Current password" name="password" type="password" autoComplete="current-password" required />
        <Field label="6-digit code" {...code} />
        {disable.error}
        <button type="submit" disabled={disable.busy} className="btn btn-line">
          Turn off sign-in code
        </button>
      </form>
    );
  if (!setup)
    return (
      <>
        <p className="mb-4 max-w-prose">Off. Turn it on so a stolen password is not enough to get in. You need an authenticator app, such as Google Authenticator.</p>
        <button type="button" className="btn btn-main" onClick={begin}>
          Set up sign-in code
        </button>
      </>
    );
  return (
    <form onSubmit={enable.submit} className="max-w-sm space-y-4">
      <p>Scan this with your authenticator app, then enter the code it shows.</p>
      <img src={setup.qr} alt="QR code for your authenticator app" width={220} height={220} />
      <p className="text-sm">
        On this phone? Type this key into the app instead: <strong className="break-all">{setup.secret}</strong>
      </p>
      <Field label="6-digit code" {...code} />
      {enable.error}
      <button type="submit" disabled={enable.busy} className="btn btn-main">
        Turn on sign-in code
      </button>
    </form>
  );
}

export default function AccountPage() {
  const { user, logout } = useSession();
  const password = useSubmit(async (form) => {
    await api("/admin/me/password", { body: { current_password: form.get("current"), new_password: form.get("new") } });
    toast.success("Password changed. Other devices are signed out.");
  });
  if (!user) return null;
  return (
    <>
      <Title
        action={
          <button type="button" className="btn btn-line" onClick={() => logout().catch((e) => toast.error(message(e)))}>
            Sign out
          </button>
        }
      >
        My account
      </Title>
      <div className="space-y-4">
        <section className="panel">
          <p className="text-lg font-bold">{user.name}</p>
          <p>{user.email}</p>
          <p className="text-moss">{ROLE_NAMES[user.role]}</p>
        </section>
        <section className="panel">
          <h2 className="mb-3">Sign-in code</h2>
          <SignInCode />
        </section>
        <section className="panel">
          <h2 className="mb-3">Password</h2>
          <form onSubmit={password.submit} className="max-w-sm space-y-4">
            <Field label="Current password" name="current" type="password" autoComplete="current-password" required />
            <Field label="New password" name="new" type="password" autoComplete="new-password" minLength={12} maxLength={128} hint="12 characters or more" required />
            {password.error}
            <button type="submit" disabled={password.busy} className="btn btn-line">
              Change password
            </button>
          </form>
        </section>
      </div>
    </>
  );
}
