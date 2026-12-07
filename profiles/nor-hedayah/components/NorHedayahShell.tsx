"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { CSSProperties, ReactNode } from "react";

import { HubDashboardSidebar } from "@hub/HubDashboardSidebar";

import { norHedayahProfileConfig } from "../profile.config";
import { NOR_HEDAYAH_ROUTES } from "../lib/norHedayahRoutes";
import {
  NOR_HEDAYAH_NAV,
  NOR_HEDAYAH_PAGE_META,
} from "./norHedayahNavConfig";
import { NorHedayahSidebarFoot } from "./NorHedayahSidebarFoot";

export function NorHedayahShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const page = NOR_HEDAYAH_PAGE_META[pathname] ?? {
    title: norHedayahProfileConfig.name,
    description: norHedayahProfileConfig.tagline,
  };
  const isStudio =
    pathname === NOR_HEDAYAH_ROUTES.studio ||
    pathname.startsWith(`${NOR_HEDAYAH_ROUTES.studio}/`);
  const isHome = pathname === "/p/nor-hedayah";

  const shellStyle = {
    ["--pv-profile-accent" as string]: norHedayahProfileConfig.accent,
  } as CSSProperties;

  return (
    <div
      className={`pv-shell pv-admin-shell${isStudio ? " is-tool-page" : ""}`}
      style={shellStyle}
    >
      <div className="pv-admin-app">
        <HubDashboardSidebar
          nav={NOR_HEDAYAH_NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link key={href} href={href} aria-current={active ? "page" : undefined}>
                <Icon size={17} strokeWidth={1.75} aria-hidden />
                <span className="pv-admin-sidebar-label">{label}</span>
              </Link>
            );
          })}
          foot={<NorHedayahSidebarFoot />}
        />
        <div className="pv-admin-workspace">
          {!isStudio ? (
            <header className="pv-admin-workspace-head">
              <div>
                <h1>{page.title}</h1>
                {page.description ? (
                  <p className="pv-admin-workspace-lede">{page.description}</p>
                ) : null}
                {isHome ? (
                  <div className="pv-hub-platform-tags" aria-label="Channels">
                    <span>Instagram</span>
                    <span>Threads</span>
                  </div>
                ) : null}
              </div>
            </header>
          ) : null}
          <div
            className={
              isStudio ? "pv-admin-page pv-admin-page--tool" : "pv-admin-page"
            }
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}