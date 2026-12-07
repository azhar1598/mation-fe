import { hubApiUrl } from "@hub/env";
import type { HubProfileConfig } from "@hub/types";

/** Server-safe PodVerdict profile metadata (no client components). */
export const podverdictProfileConfig: HubProfileConfig = {
  id: "podverdict",
  name: "PodVerdict",
  tagline: "Scorecards, discover, clips, and social publishing.",
  accent: "#087f5b",
  apiBaseUrl: hubApiUrl(),
  /** Consumer site URL (not an env var — set per brand when you deploy). */
  publicSiteUrl: "http://localhost:3000",
  adminKeyStorage: "hub-admin-key:podverdict",
  ready: true,
  iconId: "mic",
};