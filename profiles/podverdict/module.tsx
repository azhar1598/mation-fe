"use client";

import type { ReactNode } from "react";

import { profileIcon } from "@hub/profileIcons";
import type { ProfileModule } from "@hub/types";

import { AdminShell } from "./components/admin/AdminShell";
import { AdminProvider } from "./components/admin/AdminProvider";
import { ADMIN_PAGE_META } from "./components/admin/adminNavConfig";
import { podverdictProfileConfig } from "./profile.config";

const profile = {
  ...podverdictProfileConfig,
  icon: profileIcon(podverdictProfileConfig.iconId),
};

function PodverdictProvider({ children }: { children: ReactNode }) {
  return (
    <AdminProvider adminKeyStorage={profile.adminKeyStorage}>
      {children}
    </AdminProvider>
  );
}

export const podverdictProfileModule: ProfileModule = {
  profile,
  pageMeta: ADMIN_PAGE_META,
  Provider: PodverdictProvider,
  Shell: AdminShell,
};