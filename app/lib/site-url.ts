const PRODUCTION_URL = "https://efovi.vercel.app";

export function getSiteUrl() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");
  if (process.env.NODE_ENV === "production") return PRODUCTION_URL;
  if (typeof window !== "undefined") return window.location.origin;
  const vercelUrl = process.env.NEXT_PUBLIC_VERCEL_URL?.trim();
  if (vercelUrl) return `https://${vercelUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}`;
  return "http://localhost:3000";
}

export function authRedirect(path: string) {
  return new URL(path, `${getSiteUrl()}/`).toString();
}
