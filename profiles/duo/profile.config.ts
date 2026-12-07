import { hubApiUrl } from "@hub/env";
import type { HubProfileConfig } from "@hub/types";

/** Server-safe Duo profile metadata (no client components). */
export const duoProfileConfig: HubProfileConfig = {
  id: "duo",
  name: "Duo",
  tagline: "Same hub — Duo backend and screens plug in when ready.",
  accent: "#d18b16",
  apiBaseUrl: hubApiUrl(),
  publicSiteUrl: "http://localhost:3002",
  adminKeyStorage: "hub-admin-key:duo",
  ready: false,
  iconId: "users",
};