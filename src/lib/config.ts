/** Both are used by the browser and inlined at build time, so they are Docker build arguments. */
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** Uploaded and built-in photos have addresses relative to the public site. */
export const photoUrl = (url: string) => (url.startsWith("/") ? SITE_URL + url : url);
