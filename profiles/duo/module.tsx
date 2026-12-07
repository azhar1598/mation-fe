"use client";

import type { ReactNode } from "react";

import { HubDashboardSidebar } from "@hub/HubDashboardSidebar";
import { profileIcon } from "@hub/profileIcons";
import type { ProfileModule } from "@hub/types";

import { duoProfileConfig } from "./profile.config";

const profile = {
  ...duoProfileConfig,
  icon: profileIcon(duoProfileConfig.iconId),
};

function DuoShell({ children }: { children: ReactNode }) {
  return (
    <div className="pv-shell pv-admin-shell">
      <div className="pv-admin-app">
        <HubDashboardSidebar />
        <div className="pv-admin-workspace">
          <header className="pv-admin-workspace-head">
            <div>
              <h1>{profile.name}</h1>
              <p className="pv-admin-workspace-lede">{profile.tagline}</p>
            </div>
          </header>
          <div className="pv-admin-page pv-hub-stub">
            <p className="pv-hub-stub-note">
              Duo uses the same <code>NEXT_PUBLIC_API_URL</code> as every brand.
              Wire Duo routes on that backend when ready.
            </p>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

function DuoProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export const duoProfileModule: ProfileModule = {
  profile,
  pageMeta: {
    "/p/duo": {
      title: "Duo",
      description: "Duo brand — social ops profile in the hub.",
    },
  },
  Provider: DuoProvider,
  Shell: DuoShell,
};