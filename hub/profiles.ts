import type { HubProfileConfig } from "./types";

import { duoProfileConfig } from "../profiles/duo/profile.config";
import { norHedayahProfileConfig } from "../profiles/nor-hedayah/profile.config";
import { podverdictProfileConfig } from "../profiles/podverdict/profile.config";

const configs: HubProfileConfig[] = [
  podverdictProfileConfig,
  duoProfileConfig,
  norHedayahProfileConfig,
];

export function listProfileConfigs(): HubProfileConfig[] {
  return configs;
}

export function getProfileConfig(
  id: string,
): HubProfileConfig | undefined {
  return configs.find((p) => p.id === id);
}