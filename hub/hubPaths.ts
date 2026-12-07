import { getProfileConfig } from "./profiles";

/** Admin sections available per profile in this hub. */
export const PROFILE_SECTIONS: Record<string, readonly string[]> = {
  podverdict: [
    "scorecards",
    "discover",
    "clips",
    "social",
    "scheduled",
    "connections",
  ],
  duo: [],
  "nor-hedayah": ["studio", "connections", "social", "scheduled"],
};

const PROFILE_PATH = /^\/p\/([^/]+)(?:\/([^/?]+))?/;

export function getProfileIdFromPath(pathname: string): string | null {
  const m = pathname.match(PROFILE_PATH);
  return m?.[1] ?? null;
}

export function getProfileSectionFromPath(pathname: string): string {
  const m = pathname.match(PROFILE_PATH);
  return m?.[2] ?? "scorecards";
}

export function hrefForProfileSection(
  profileId: string,
  section: string,
  queryString?: string | null,
): string {
  const suffix = queryString?.startsWith("?")
    ? queryString
    : queryString
      ? `?${queryString}`
      : "";
  const allowed = PROFILE_SECTIONS[profileId] ?? [];
  if (allowed.includes(section)) {
    return `/p/${profileId}/${section}${suffix}`;
  }
  const config = getProfileConfig(profileId);
  if (config?.ready && allowed.includes("scorecards")) {
    return `/p/${profileId}/scorecards${suffix}`;
  }
  return `/p/${profileId}${suffix}`;
}