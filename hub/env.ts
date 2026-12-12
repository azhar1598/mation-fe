const PROD_API_URL = "https://mation-be-production.up.railway.app";

/** Shared API origin for every brand profile in this hub. */
export function hubApiUrl(): string {
  const base =
    process.env.NEXT_PUBLIC_API_URL?.trim() ||
    (process.env.NODE_ENV === "production"
      ? PROD_API_URL
      : "http://localhost:5056");
  return base.replace(/\/$/, "");
}
