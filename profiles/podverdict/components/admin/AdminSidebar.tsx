"use client";

import { Lock, RefreshCw } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { HubDashboardSidebar } from "@hub/HubDashboardSidebar";

import { useAdmin } from "./AdminProvider";
import { ADMIN_NAV } from "./adminNavConfig";

type Props = {
  onRefresh: () => void;
  onLock: () => void;
};

export function AdminSidebar({ onRefresh, onLock }: Props) {
  const pathname = usePathname();
  const ctx = useAdmin();
  const { loading } = ctx;

  return (
    <HubDashboardSidebar
      nav={ADMIN_NAV.map((item) => {
        const active =
          pathname === item.href ||
          (item.href !== "/" && pathname.startsWith(`${item.href}/`));
        const Icon = item.icon;
        const badge = item.badge?.(ctx);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
          >
            <Icon size={17} strokeWidth={1.75} aria-hidden />
            <span className="pv-admin-sidebar-label">{item.label}</span>
            {badge != null && (
              <span className="pv-admin-sidebar-count">{badge}</span>
            )}
          </Link>
        );
      })}
      foot={
        <>
          <button
            type="button"
            className="pv-admin-sidebar-refresh"
            disabled={loading}
            onClick={onRefresh}
          >
            <RefreshCw
              size={16}
              className={loading ? "is-spinning" : undefined}
            />
            Refresh data
          </button>
          <button
            type="button"
            className="pv-admin-sidebar-lock"
            onClick={onLock}
          >
            <Lock size={14} aria-hidden />
            Lock dashboard
          </button>
        </>
      }
    />
  );
}