"use client";

import type { CSSProperties } from "react";

import {
  DEFAULT_REEL_TRACK,
  POST_FORMATS,
  POST_LAYOUTS,
  POST_THEMES,
  POST_WIDTH,
  type NorHedayahPostDraft,
} from "../lib/postTemplate";
import styles from "./PostTemplateStudio.module.css";

type Props = {
  draft: NorHedayahPostDraft;
  patch: (part: Partial<NorHedayahPostDraft>) => void;
};

export function StudioDesignPanel({ draft, patch }: Props) {
  return (
    <>
      <fieldset className={styles.designGroup}>
        <legend>Canvas size</legend>
        <div className={styles.sizes}>
          {POST_FORMATS.map(({ id, label, height }) => (
            <button
              type="button"
              key={id}
              aria-pressed={draft.format === id}
              onClick={() => patch({
                format: id,
                ...(id === "reel" && !draft.reelTrack ? { reelTrack: DEFAULT_REEL_TRACK } : {}),
              })}
            >
              <span className={styles.aspectIcon} style={{ aspectRatio: `${POST_WIDTH} / ${height}` }} aria-hidden />
              <span>{label}<small>{POST_WIDTH} × {height}</small></span>
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className={styles.designGroup}>
        <legend>Color theme</legend>
        <div className={styles.swatches}>
          {POST_THEMES.map(({ id, label, swatch }) => (
            <button type="button" key={id} aria-pressed={draft.themeId === id} onClick={() => patch({ themeId: id })}>
              <span className={styles.swatch} style={{ "--nh-swatch": swatch } as CSSProperties} aria-hidden />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className={styles.designGroup}>
        <legend>Text layout</legend>
        <div className={styles.layouts}>
          {POST_LAYOUTS.map(({ id, label }) => (
            <button type="button" key={id} aria-pressed={draft.layout === id} onClick={() => patch({ layout: id })}>
              {label}
            </button>
          ))}
        </div>
      </fieldset>
      <label className={styles.toggle}>
        <input type="checkbox" checked={draft.showBrandMark} onChange={(event) => patch({ showBrandMark: event.target.checked })} />
        Show account handle on card
      </label>
    </>
  );
}
