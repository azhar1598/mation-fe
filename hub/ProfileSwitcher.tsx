"use client";

import { ChevronsUpDown } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { CSSProperties } from "react";

import {
  getProfileIdFromPath,
  getProfileSectionFromPath,
  hrefForProfileSection,
} from "./hubPaths";
import { profileIcon } from "./profileIcons";
import { listProfiles } from "./registry";

const profiles = listProfiles().map((profile) => ({
  ...profile,
  Icon: profileIcon(profile.iconId),
}));

export function ProfileSwitcher() {
  const pathname = usePathname();
  const router = useRouter();
  const search = useSearchParams().toString();
  const currentId = getProfileIdFromPath(pathname);
  const current = profiles.find((profile) => profile.id === currentId) ?? profiles[0];
  if (!current) return null;

  return (
    <label className="pv-admin-brand-picker">
      <span className="pv-admin-brand-picker-label">Brand</span>
      <span className="pv-admin-brand-picker-control">
        <span className="pv-admin-brand-picker-icon" style={{ "--hub-brand": current.accent } as CSSProperties}>
          <current.Icon size={16} aria-hidden />
        </span>
        <select
          aria-label="Brand"
          value={current.id}
          onChange={(event) => {
            const next = event.target.value;
            if (next !== current.id) {
              router.push(hrefForProfileSection(next, getProfileSectionFromPath(pathname), search));
            }
          }}
        >
          {profiles.map((profile) => (
            <option key={profile.id} value={profile.id}>{profile.name}</option>
          ))}
        </select>
        <ChevronsUpDown size={15} className="pv-admin-brand-picker-chevron" aria-hidden />
      </span>
    </label>
  );
}