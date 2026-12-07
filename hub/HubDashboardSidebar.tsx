"use client";

import { Layers3 } from "lucide-react";
import type { ReactNode } from "react";
import { ProfileSwitcher } from "./ProfileSwitcher";

type Props = {
  nav?: ReactNode;
  foot?: ReactNode;
};

export function HubDashboardSidebar({ nav, foot }: Props) {
  return (
    <aside className="pv-admin-sidebar" aria-label="Social Ops sidebar">
      <header className="pv-admin-sidebar-brand">
        <span className="pv-admin-sidebar-mark">
          <Layers3 size={19} aria-hidden />
        </span>
        <div>
          <p>Social Ops</p>
          <span>Workspace</span>
        </div>
      </header>
      <div className="pv-admin-sidebar-main">
        <ProfileSwitcher />
        {nav ? (
          <nav className="pv-admin-sidebar-group" aria-label="Workspace pages">
            <p className="pv-admin-sidebar-nav-kicker" aria-hidden>
              Pages
            </p>
            <div className="pv-admin-sidebar-nav">{nav}</div>
          </nav>
        ) : null}
      </div>
      {foot ? <div className="pv-admin-sidebar-foot">{foot}</div> : null}
    </aside>
  );
}