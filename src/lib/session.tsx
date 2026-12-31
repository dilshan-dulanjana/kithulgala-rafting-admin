"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { API_URL } from "./config";
import type { Staff } from "./types";

/**
 * The access token lives only in memory. A refresh token sits in an HttpOnly cookie that
 * scripts cannot read, and is exchanged for a new access token when the app opens.
 */
let accessToken: string | null = null;
let refreshing: Promise<Staff | null> | null = null;
let onExpired: () => void = () => {};

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

export const message = (e: unknown) => (e instanceof ApiError ? e.message : "Something went wrong. Try again.");

interface TokenResponse {
  access_token: string;
  user: Staff;
}
type LoginResponse = TokenResponse | { mfa_required: true; mfa_token: string };

interface Init {
  method?: string;
  body?: unknown;
}

async function send(path: string, { method, body }: Init = {}): Promise<Response> {
  const form = body instanceof FormData;
  try {
    return await fetch(`${API_URL}${path}`, {
      method: method ?? (body === undefined ? "GET" : "POST"),
      credentials: "include",
      headers: {
        ...(body === undefined || form ? {} : { "Content-Type": "application/json" }),
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body: body === undefined ? undefined : form ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("No connection. Check your internet and try again.", 0);
  }
}

async function read<T>(res: Response): Promise<T> {
  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(body?.detail ?? "Something went wrong. Try again.", res.status);
  return body as T;
}

/** Many callers, one request: parallel refreshes would rotate the cookie against each other. */
function refresh(): Promise<Staff | null> {
  refreshing ??= send("/auth/refresh", { method: "POST" })
    .then(async (res) => {
      if (!res.ok) {
        if (res.status === 401) accessToken = null;
        return null;
      }
      const data = await read<TokenResponse>(res);
      accessToken = data.access_token;
      return data.user;
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

export async function api<T = void>(path: string, init?: Init): Promise<T> {
  let res = await send(path, init);
  if (res.status === 401) {
    if (await refresh()) res = await send(path, init);
    else if (!accessToken) onExpired();
  }
  return read<T>(res);
}

interface Session {
  status: "loading" | "in" | "out";
  user: Staff | null;
  /** Returns a token when a code from the authenticator app is needed next. */
  login: (email: string, password: string) => Promise<string | null>;
  confirmCode: (mfaToken: string, code: string) => Promise<void>;
  logout: () => Promise<void>;
  reload: () => Promise<void>;
}

const SessionContext = createContext<Session | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Staff | null>(null);
  const [status, setStatus] = useState<Session["status"]>("loading");

  useEffect(() => {
    let active = true;
    const apply = (u: Staff | null) => {
      if (!active) return;
      setUser(u);
      setStatus(u ? "in" : "out");
    };
    onExpired = () => apply(null);
    refresh()
      .then(apply)
      .catch(() => apply(null));
    return () => {
      active = false;
    };
  }, []);

  const enter = useCallback((data: TokenResponse) => {
    accessToken = data.access_token;
    setUser(data.user);
    setStatus("in");
  }, []);

  const login = useCallback<Session["login"]>(
    async (email, password) => {
      const data = await read<LoginResponse>(await send("/auth/login", { body: { email, password } }));
      if ("mfa_token" in data) return data.mfa_token;
      enter(data);
      return null;
    },
    [enter],
  );
  const confirmCode = useCallback<Session["confirmCode"]>(
    async (mfa_token, code) => enter(await read<TokenResponse>(await send("/auth/mfa", { body: { mfa_token, code } }))),
    [enter],
  );
  const logout = useCallback(async () => {
    await read(await send("/auth/logout", { method: "POST" }));
    accessToken = null;
    setUser(null);
    setStatus("out");
  }, []);
  const reload = useCallback(async () => setUser(await api<Staff>("/admin/me")), []);

  const value = useMemo(
    () => ({ status, user, login, confirmCode, logout, reload }),
    [status, user, login, confirmCode, logout, reload],
  );
  return <SessionContext value={value}>{children}</SessionContext>;
}

export function useSession(): Session {
  const session = useContext(SessionContext);
  if (!session) throw new Error("useSession needs SessionProvider");
  return session;
}

/** Loads a path and reloads on demand. An empty path loads nothing. */
export function useLoad<T>(path: string) {
  const [state, setState] = useState<{ path: string; data?: T; error?: string }>({ path: "" });
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    if (!path) return;
    let active = true;
    api<T>(path)
      .then((data) => active && setState({ path, data }))
      .catch((e) => active && setState((s) => ({ path, data: s.path === path ? s.data : undefined, error: message(e) })));
    return () => {
      active = false;
    };
  }, [path, turn]);
  const reload = useCallback(() => setTurn((n) => n + 1), []);
  const current = state.path === path ? state : undefined;
  return { data: current?.data, error: current?.error, reload };
}
