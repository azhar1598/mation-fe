"use client";

import { Megaphone, Shield } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { HubDashboardSidebar } from "@hub/HubDashboardSidebar";
import { getProfileIdFromPath } from "@hub/hubPaths";
import { getProfileConfig } from "@hub/profiles";

import { ADMIN_ROUTES } from "@/lib/adminRoutes";

import { ADMIN_PAGE_META } from "./adminNavConfig";
import { ADMIN_PLATFORMS, useAdmin } from "./AdminProvider";
import { AdminFlash } from "./AdminFlash";
import { AdminSidebar } from "./AdminSidebar";

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const profileId = getProfileIdFromPath(pathname) ?? "podverdict";
  const profileMeta = getProfileConfig(profileId);
  const page = ADMIN_PAGE_META[pathname] ?? {
    title: profileMeta?.name ?? "Dashboard",
    description: "",
  };

  const {
    activeKey,
    draftKey,
    setDraftKey,
    unlock,
    lock,
    status,
    notice,
    setNotice,
    error,
    setError,
    publishSlug,
    setPublishSlug,
    publishingEpisode,
    selectedPlatforms,
    togglePlatform,
    publishBusy,
    runPublish,
    runSchedule,
    scheduleAt,
    setScheduleAt,
    canPublishDirect,
    loadData,
  } = useAdmin();

  return (
    <div
      className="pv-shell pv-admin-shell"
      style={
        profileMeta?.accent
          ? ({ ["--pv-profile-accent" as string]: profileMeta.accent } as const)
          : undefined
      }
    >
      {!activeKey ? (
        <div className="pv-admin-app">
          <HubDashboardSidebar />
          <main className="pv-admin-gate-screen">
            <section className="pv-admin-gate-card">
              <GateIcon />
              <h1>Unlock {profileMeta?.name ?? "dashboard"}</h1>
              <p>
                Enter your admin secret to access scorecards, clips, and social
                publishing.
              </p>
              <form className="pv-admin-key-form" onSubmit={unlock}>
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
                <button type="submit" disabled={!draftKey.trim()}>
                  Unlock dashboard
                </button>
              </form>
              {error && <p className="pv-admin-error" role="alert">{error}</p>}
              {profileMeta?.publicSiteUrl ? (
                <a href={profileMeta.publicSiteUrl} className="pv-admin-gate-back">
                  ← {profileMeta.name} public site
                </a>
              ) : null}
            </section>
          </main>
        </div>
      ) : (
        <div className="pv-admin-app">
          <AdminSidebar
            onRefresh={() => void loadData()}
            onLock={lock}
          />

          <div className="pv-admin-workspace">
            <header className="pv-admin-workspace-head">
              <div>
                <h1>{page.title}</h1>
                {page.description ? (
                  <p className="pv-admin-workspace-lede">{page.description}</p>
                ) : null}
              </div>
              {status && (
                <IntegrationChips status={status} />
              )}
            </header>

            {notice && (
              <AdminFlash
                variant="ok"
                message={notice}
                onDismiss={() => setNotice(null)}
              />
            )}
            {error && (
              <AdminFlash
                variant="error"
                message={error}
                onDismiss={() => setError(null)}
              />
            )}

            {publishSlug && publishingEpisode && (
              <section className="pv-admin-publish-panel">
                <div className="pv-admin-publish-head">
                  <div>
                    <span className="pv-overline">Publish</span>
                    <h2>{publishingEpisode.title}</h2>
                  </div>
                  <button
                    type="button"
                    className="pv-admin-publish-dismiss"
                    onClick={() => setPublishSlug(null)}
                  >
                    Cancel
                  </button>
                </div>
                <PublishPlatformChips
                  platforms={ADMIN_PLATFORMS}
                  selected={selectedPlatforms}
                  toggle={togglePlatform}
                />
                <label className="pv-admin-schedule-when">
                  Schedule (optional)
                  <input
                    type="datetime-local"
                    value={scheduleAt}
                    onChange={(e) => setScheduleAt(e.target.value)}
                  />
                </label>
                <div className="pv-admin-publish-actions">
                  <button
                    type="button"
                    className="pv-admin-btn-primary"
                    disabled={
                      publishBusy ||
                      selectedPlatforms.length === 0 ||
                      !canPublishDirect
                    }
                    onClick={() => void runPublish(publishSlug)}
                  >
                    <Megaphone size={16} />
                    {publishBusy ? "Publishing…" : "Post now"}
                  </button>
                  <button
                    type="button"
                    className="pv-admin-btn-secondary"
                    disabled={
                      publishBusy ||
                      selectedPlatforms.length === 0 ||
                      !scheduleAt ||
                      !canPublishDirect
                    }
                    onClick={() => void runSchedule(publishSlug)}
                  >
                    Schedule
                  </button>
                </div>
              </section>
            )}

            <div className="pv-admin-page">{children}</div>
          </div>
        </div>
      )}
    </div>
  );
}

function GateIcon() {
  return (
    <span className="pv-admin-gate-icon" aria-hidden>
      <Shield size={26} />
    </span>
  );
}

function IntegrationChips({
  status,
}: {
  status: NonNullable<ReturnType<typeof useAdmin>["status"]>;
}) {
  const metaOk = status.metaConfigured;
  const liOk = status.linkedinConfigured;
  const geminiOk = status.geminiConfigured;
  return (
    <div className="pv-admin-status-chips" aria-label="Integration status">
      <span className={geminiOk ? "is-on" : "is-off"} title="Gemini">
        Gemini
      </span>
      <span className={metaOk ? "is-on" : "is-off"} title="Meta">
        Meta
      </span>
      <span className={liOk ? "is-on" : "is-off"} title="LinkedIn">
        LinkedIn
      </span>
      <span className="pv-admin-status-provider">{status.provider}</span>
    </div>
  );
}

function PublishPlatformChips({
  platforms,
  selected,
  toggle,
}: {
  platforms: { id: string; label: string }[];
  selected: string[];
  toggle: (id: string) => void;
}) {
  return (
    <div className="pv-admin-platforms pv-admin-platforms-chips">
      {platforms.map((p) => {
        const on = selected.includes(p.id);
        return (
          <button
            key={p.id}
            type="button"
            className={on ? "is-on" : undefined}
            onClick={() => toggle(p.id)}
          >
            {p.label}
          </button>
        );
      })}
    </div>
  );
}