"use client";

import { duoProfileModule } from "../profiles/duo/module";
import { norHedayahProfileModule } from "../profiles/nor-hedayah/module";
import { podverdictProfileModule } from "../profiles/podverdict/module";
import type { ProfileModule } from "./types";

const uiById: Record<string, ProfileModule> = {
  podverdict: podverdictProfileModule,
  duo: duoProfileModule,
  "nor-hedayah": norHedayahProfileModule,
};

export function getProfileUiModule(id: string): ProfileModule | undefined {
  return uiById[id];
}