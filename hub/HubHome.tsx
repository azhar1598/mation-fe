"use client";

import { Layers } from "lucide-react";
import Link from "next/link";

import { profileIcon } from "./profileIcons";
import { listProfiles } from "./registry";

export function HubHome() {
  const profiles = listProfiles();

  return (
    <div className="pv-hub-home">
      <header className="pv-hub-home-head">
        <Layers size={28} aria-hidden />
        <h1>Social ops hub</h1>
        <p>
          The only operator app for your brands. Pick PodVerdict, Duo, or the
          next product — publishing, queues, and connections all live here.
        </p>
      </header>
      <ul className="pv-hub-profile-grid">
        {profiles.map((profile) => {
          const Icon = profileIcon(profile.iconId);
          return (
          <li key={profile.id}>
            <Link
              href={
                profile.ready
                  ? `/p/${profile.id}/scorecards`
                  : `/p/${profile.id}`
              }
              className="pv-hub-profile-card"
            >
              <span
                className="pv-hub-profile-accent"
                style={{ background: profile.accent }}
              />
              <Icon size={20} aria-hidden className="pv-hub-profile-icon" />
              <span className="pv-hub-profile-name">{profile.name}</span>
              <span className="pv-hub-profile-tagline">{profile.tagline}</span>
              {!profile.ready && (
                <span className="pv-hub-profile-soon">Setup</span>
              )}
            </Link>
          </li>
          );
        })}
      </ul>
    </div>
  );
}