"use client";

import { ChevronDown, Lock, ShieldCheck } from "lucide-react";

import { useAdmin } from "@/components/admin/AdminProvider";

export function NorHedayahSidebarFoot() {
  const { activeKey, draftKey, setDraftKey, unlock, lock, error } = useAdmin();

  if (activeKey) {
    return (
      <>
        <div className="pv-hub-sidebar-status">
          <span className="pv-hub-sidebar-status-pill">
            <ShieldCheck size={14} aria-hidden />
            Admin access
          </span>
          <button type="button" className="pv-hub-sidebar-lock-btn" onClick={lock}>
            <Lock size={14} aria-hidden />
            Lock
          </button>
        </div>
        {error ? (
          <p className="pv-hub-sidebar-unlock-error" role="alert">{error}</p>
        ) : null}
      </>
    );
  }

  return (
    <details className="pv-hub-sidebar-unlock" open={error ? true : undefined}>
      <summary>
        <Lock size={16} aria-hidden />
        <span>Unlock admin</span>
        <ChevronDown size={15} aria-hidden />
      </summary>
      <form className="pv-hub-sidebar-unlock-form" onSubmit={unlock}>
        <label>
          Admin secret
          <input
            type="password"
            value={draftKey}
            onChange={(e) => setDraftKey(e.target.value)}
            autoComplete="off"
            required
          />
        </label>
        <button type="submit" disabled={!draftKey.trim()}>Unlock</button>
        {error ? (
          <p className="pv-hub-sidebar-unlock-error" role="alert">{error}</p>
        ) : null}
      </form>
    </details>
  );
}