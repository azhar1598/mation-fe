"use client";

import type { ReactNode } from "react";

import { profileIcon } from "@hub/profileIcons";
import type { ProfileModule } from "@hub/types";

import { AdminProvider } from "@/components/admin/AdminProvider";

import { NorHedayahShell } from "./components/NorHedayahShell";
import { NOR_HEDAYAH_PAGE_META } from "./components/norHedayahNavConfig";
import { norHedayahProfileConfig } from "./profile.config";

const profile = {
  ...norHedayahProfileConfig,
  icon: profileIcon(norHedayahProfileConfig.iconId),
};

function NorHedayahProvider({ children }: { children: ReactNode }) {
  return (
    <AdminProvider adminKeyStorage={profile.adminKeyStorage}>
      {children}
    </AdminProvider>
  );
}

export const norHedayahProfileModule: ProfileModule = {
  profile,
  pageMeta: NOR_HEDAYAH_PAGE_META,
  Provider: NorHedayahProvider,
  Shell: NorHedayahShell,
};