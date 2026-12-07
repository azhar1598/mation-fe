import { getProfileConfig, listProfileConfigs } from "./profiles";
import type { HubProfileConfig } from "./types";

/** Server-safe profile lookup — do not import client `module.tsx` files here. */
export function listProfiles(): HubProfileConfig[] {
  return listProfileConfigs();
}

export function getProfileModule(
  id: string,
): { profile: HubProfileConfig } | undefined {
  const profile = getProfileConfig(id);
  if (!profile) return undefined;
  return { profile };
}

export function getProfileOrThrow(id: string): { profile: HubProfileConfig } {
  const mod = getProfileModule(id);
  if (!mod) throw new Error(`Unknown profile: ${id}`);
  return mod;
}