"use client";

import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { getProfileUiModule } from "./profileUi";

export function ProfileLayoutClient({
  profileId,
  children,
}: {
  profileId: string;
  children: ReactNode;
}) {
  const mod = getProfileUiModule(profileId);
  if (!mod) notFound();

  return (
    <mod.Provider>
      <mod.Shell>{children}</mod.Shell>
    </mod.Provider>
  );
}