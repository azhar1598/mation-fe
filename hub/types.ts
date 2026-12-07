import type { LucideIcon } from "lucide-react";
import type { ComponentType, ReactNode } from "react";

/** Serializable profile row (safe to import from Server Components). */
export type HubProfileConfig = {
  id: string;
  name: string;
  tagline: string;
  accent: string;
  apiBaseUrl: string;
  publicSiteUrl: string;
  adminKeyStorage: string;
  /** Shown on hub home when profile is not fully wired yet */
  ready: boolean;
  iconId: string;
};

/** One consumer brand / product (PodVerdict, Duo, …) in the social ops hub. */
export type HubProfile = HubProfileConfig & {
  icon: LucideIcon;
};

export type HubProfilePageMeta = Record<
  string,
  { title: string; description: string }
>;

export type ProfileModule = {
  profile: HubProfile;
  pageMeta: HubProfilePageMeta;
  Provider: ComponentType<{ children: ReactNode }>;
  Shell: ComponentType<{ children: ReactNode }>;
};