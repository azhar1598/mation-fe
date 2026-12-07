import { hubApiUrl } from "@hub/env";
import type { HubProfileConfig } from "@hub/types";

import { NOR_QURAN_BRAND_NAME } from "./brand";

/** Quran-focused Threads & Instagram — social ops in the hub. */
export const norHedayahProfileConfig: HubProfileConfig = {
  id: "nor-hedayah",
  name: NOR_QURAN_BRAND_NAME,
  tagline: "Quran on Threads & Instagram — publish, queue, and connect.",
  accent: "#1a6b52",
  apiBaseUrl: hubApiUrl(),
  /** Update to your @handle or link-in-bio when deployed. */
  publicSiteUrl: "https://www.instagram.com/",
  adminKeyStorage: "hub-admin-key:nor-hedayah",
  ready: true,
  iconId: "book",
};