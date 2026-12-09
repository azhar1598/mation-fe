/** Shared API origin for every brand profile in this hub. */
export function hubApiUrl(): string {
  const base =
    process.env.NEXT_PUBLIC_API_URL?.trim() || "http://localhost:5056";
  return base.replace(/\/$/, "");
}