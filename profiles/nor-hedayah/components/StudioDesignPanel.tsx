"use client";

import { useCallback, useEffect, useState, type CSSProperties } from "react";

import {
  DEFAULT_REEL_TRACK,
  POST_FORMATS,
  POST_LAYOUTS,
  POST_PHOTO_FILTERS,
  POST_TEMPLATES,
  POST_THEMES,
  POST_WIDTH,
  PRESET_STICKERS,
  type NorHedayahPostDraft,
  type PostSticker,
  type PostTemplateCategory,
} from "../lib/postTemplate";
import styles from "./PostTemplateStudio.module.css";

type Props = {
  draft: NorHedayahPostDraft;
  patch: (part: Partial<NorHedayahPostDraft>) => void;
};

type DesignSubTab = "templates" | "photos" | "filters" | "stickers";

type PexelsItem = {
  id: number;
  alt: string;
  photographer: string;
  thumb: string;
  proxyUrl: string;
};

const CATEGORIES: { id: PostTemplateCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "classic", label: "Classic" },
  { id: "minimal", label: "Minimal" },
  { id: "dark", label: "Dark" },
  { id: "editorial", label: "Editorial" },
];

const PEXELS_VIBES = [
  { label: "Mosque", query: "islamic mosque architecture" },
  { label: "Night sky", query: "night sky stars calm" },
  { label: "Desert", query: "desert sunset golden" },
  { label: "Mountains", query: "misty mountains calm nature" },
  { label: "Ocean", query: "calm ocean horizon" },
  { label: "Clouds", query: "soft pastel sky clouds" },
];

export function StudioDesignPanel({ draft, patch }: Props) {
  const [subTab, setSubTab] = useState<DesignSubTab>("templates");
  const [category, setCategory] = useState<PostTemplateCategory>("all");
  const [pexelsQuery, setPexelsQuery] = useState("islamic mosque architecture");
  const [photos, setPhotos] = useState<PexelsItem[]>([]);
  const [pexelsLoading, setPexelsLoading] = useState(false);
  const [pexelsError, setPexelsError] = useState("");
  const [customLabel, setCustomLabel] = useState("");

  const toggleSticker = (sticker: PostSticker) => {
    const exists = draft.stickers.some((s) => s.id === sticker.id);
    if (exists) {
      patch({ stickers: draft.stickers.filter((s) => s.id !== sticker.id) });
    } else if (draft.stickers.length < 3) {
      patch({ stickers: [...draft.stickers, sticker] });
    }
  };

  const addCustomLabel = () => {
    const text = customLabel.trim();
    if (!text || draft.stickers.length >= 3) return;
    patch({
      stickers: [
        ...draft.stickers,
        { id: `custom-${Date.now()}`, label: text, style: "light" },
      ],
    });
    setCustomLabel("");
  };

  const searchPexels = useCallback(async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    setPexelsLoading(true);
    setPexelsError("");
    try {
      const res = await fetch(
        `/api/pexels?query=${encodeURIComponent(trimmed)}&per_page=9`,
      );
      const data = (await res.json()) as {
        photos?: PexelsItem[];
        message?: string;
      };
      if (!res.ok) {
        setPexelsError(data.message ?? "Could not load Pexels photos.");
        return;
      }
      setPhotos(data.photos ?? []);
    } catch {
      setPexelsError("Could not reach Pexels search.");
    } finally {
      setPexelsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (subTab === "photos" && photos.length === 0 && !pexelsLoading) {
      void searchPexels(pexelsQuery);
    }
  }, [subTab, photos.length, pexelsLoading, pexelsQuery, searchPexels]);

  const visibleTemplates =
    category === "all"
      ? POST_TEMPLATES
      : POST_TEMPLATES.filter((t) => t.category === category);

  return (
    <>
      <div className={styles.designSubTabs} role="tablist" aria-label="Visual style">
        <button
          type="button"
          role="tab"
          className={styles.designSubTab}
          aria-selected={subTab === "templates"}
          onClick={() => setSubTab("templates")}
        >
          Templates
        </button>
        <button
          type="button"
          role="tab"
          className={styles.designSubTab}
          aria-selected={subTab === "photos"}
          onClick={() => setSubTab("photos")}
        >
          Photos
        </button>
        <button
          type="button"
          role="tab"
          className={styles.designSubTab}
          aria-selected={subTab === "filters"}
          onClick={() => setSubTab("filters")}
        >
          Filters
        </button>
        <button
          type="button"
          role="tab"
          className={styles.designSubTab}
          aria-selected={subTab === "stickers"}
          onClick={() => setSubTab("stickers")}
        >
          Stickers
        </button>
      </div>

      {subTab === "templates" ? (
        <fieldset className={styles.designGroup}>
          <legend>Templates</legend>
          <div
            className={styles.templateFilters}
            role="group"
            aria-label="Filter templates"
          >
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={styles.templateFilter}
                aria-pressed={category === cat.id}
                onClick={() => setCategory(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>
          <div className={styles.templateGrid}>
            {visibleTemplates.map((tpl) => {
              const active =
                !draft.backgroundImageUrl &&
                draft.themeId === tpl.themeId &&
                draft.templateStyle === tpl.templateStyle &&
                draft.layout === tpl.layout;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  className={styles.templateCard}
                  aria-pressed={active}
                  onClick={() =>
                    patch({
                      themeId: tpl.themeId,
                      templateStyle: tpl.templateStyle,
                      layout: tpl.layout,
                      backgroundImageUrl: "",
                    })
                  }
                >
                  <div
                    className={styles.templateThumb}
                    data-style={tpl.templateStyle}
                    style={{
                      background: tpl.previewBg,
                      color: tpl.previewInk,
                    }}
                  >
                    <span
                      className={styles.templateThumbFrame}
                      style={{ color: tpl.previewAccent }}
                      aria-hidden
                    />
                    <div className={styles.templateThumbLines}>
                      {tpl.layout === "ayah-card" ? (
                        <span
                          className={styles.templateThumbAr}
                          lang="ar"
                          dir="rtl"
                        >
                          فَإِنَّ مَعَ الْعُسْرِ يُسْرًا
                        </span>
                      ) : null}
                      <span className={styles.templateThumbEn}>
                        “With hardship comes ease.”
                      </span>
                    </div>
                  </div>
                  <div className={styles.templateThumbMeta}>
                    <span className={styles.templateName}>{tpl.name}</span>
                    <span className={styles.templateTag}>{tpl.category}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </fieldset>
      ) : null}

      {subTab === "photos" ? (
        <fieldset className={styles.designGroup}>
          <legend>Background photos (Pexels)</legend>
          <div className={styles.pexelsSearchRow}>
            <input
              type="search"
              className={styles.pexelsInput}
              placeholder="Search Pexels (e.g. mosque, stars, desert)…"
              value={pexelsQuery}
              onChange={(e) => setPexelsQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void searchPexels(pexelsQuery);
                }
              }}
              aria-label="Search Pexels background photos"
            />
            <button
              type="button"
              className={styles.pexelsSearchBtn}
              disabled={pexelsLoading}
              onClick={() => void searchPexels(pexelsQuery)}
            >
              {pexelsLoading ? "…" : "Search"}
            </button>
          </div>
          <div className={styles.templateFilters}>
            {PEXELS_VIBES.map((vibe) => (
              <button
                key={vibe.label}
                type="button"
                className={styles.templateFilter}
                aria-pressed={pexelsQuery === vibe.query}
                onClick={() => {
                  setPexelsQuery(vibe.query);
                  void searchPexels(vibe.query);
                }}
              >
                {vibe.label}
              </button>
            ))}
          </div>

          {pexelsError ? (
            <p className={styles.pexelsStatus} role="alert">
              {pexelsError}
            </p>
          ) : photos.length > 0 ? (
            <div className={styles.pexelsGrid}>
              {photos.map((photo) => {
                const selected = draft.backgroundImageUrl === photo.proxyUrl;
                return (
                  <button
                    key={photo.id}
                    type="button"
                    className={styles.pexelsThumbBtn}
                    aria-pressed={selected}
                    title={`Photo by ${photo.photographer}`}
                    onClick={() =>
                      patch({
                        backgroundImageUrl: selected ? "" : photo.proxyUrl,
                      })
                    }
                  >
                    <img
                      src={photo.thumb}
                      alt={photo.alt}
                      className={styles.pexelsThumbImg}
                      loading="lazy"
                    />
                  </button>
                );
              })}
            </div>
          ) : (
            <p className={styles.pexelsStatus}>
              {pexelsLoading ? "Loading Pexels photos…" : "No photos found."}
            </p>
          )}

          {draft.backgroundImageUrl ? (
            <div className={styles.pexelsControls}>
              <label className={styles.pexelsSlider}>
                <span>Overlay</span>
                <input
                  type="range"
                  min={0.2}
                  max={0.8}
                  step={0.05}
                  value={draft.backgroundDim}
                  onChange={(e) =>
                    patch({ backgroundDim: Number(e.target.value) })
                  }
                />
                <span>{Math.round(draft.backgroundDim * 100)}%</span>
              </label>
              <button
                type="button"
                className={styles.pexelsClearBtn}
                onClick={() => patch({ backgroundImageUrl: "" })}
              >
                Remove photo
              </button>
            </div>
          ) : null}
        </fieldset>
      ) : null}

      {subTab === "filters" ? (
        <fieldset className={styles.designGroup}>
          <legend>Instagram filters</legend>
          <div className={styles.igFilterGrid}>
            {POST_PHOTO_FILTERS.map((f) => {
              const active = draft.backgroundFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  className={styles.igFilterCard}
                  aria-pressed={active}
                  onClick={() => patch({ backgroundFilter: f.id })}
                >
                  <div
                    className={styles.igFilterPreview}
                    style={{ filter: f.cssFilter }}
                  >
                    {draft.backgroundImageUrl ? (
                      <img src={draft.backgroundImageUrl} alt="" />
                    ) : (
                      <span lang="ar">نور</span>
                    )}
                  </div>
                  <span className={styles.igFilterName}>{f.label}</span>
                </button>
              );
            })}
          </div>
        </fieldset>
      ) : null}

      {subTab === "stickers" ? (
        <fieldset className={styles.designGroup}>
          <legend>Labels &amp; stickers (up to 3)</legend>
          <div className={styles.pexelsSearchRow}>
            <input
              type="text"
              className={styles.pexelsInput}
              placeholder="Custom label (e.g. Ramadan Day 5)…"
              maxLength={32}
              value={customLabel}
              onChange={(e) => setCustomLabel(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCustomLabel();
                }
              }}
              aria-label="Custom sticker label"
            />
            <button
              type="button"
              className={styles.pexelsSearchBtn}
              disabled={!customLabel.trim() || draft.stickers.length >= 3}
              onClick={addCustomLabel}
            >
              Add
            </button>
          </div>
          <div className={styles.stickerGrid}>
            {PRESET_STICKERS.map((s) => {
              const active = draft.stickers.some((item) => item.id === s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  className={styles.stickerBtn}
                  aria-pressed={active}
                  onClick={() => toggleSticker(s)}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
          {draft.stickers.length > 0 ? (
            <div className={styles.pexelsControls}>
              <div className={styles.templateFilters} style={{ marginBottom: 0 }}>
                <button
                  type="button"
                  className={styles.templateFilter}
                  aria-pressed={draft.stickerPosition === "top"}
                  onClick={() => patch({ stickerPosition: "top" })}
                >
                  Top
                </button>
                <button
                  type="button"
                  className={styles.templateFilter}
                  aria-pressed={draft.stickerPosition === "bottom"}
                  onClick={() => patch({ stickerPosition: "bottom" })}
                >
                  Bottom
                </button>
              </div>
              <button
                type="button"
                className={styles.pexelsClearBtn}
                onClick={() => patch({ stickers: [] })}
              >
                Clear ({draft.stickers.length})
              </button>
            </div>
          ) : null}
        </fieldset>
      ) : null}

      <fieldset className={styles.designGroup}>
        <legend>Canvas size</legend>
        <div className={styles.sizes}>
          {POST_FORMATS.map(({ id, label, height }) => (
            <button
              type="button"
              key={id}
              aria-pressed={draft.format === id}
              onClick={() =>
                patch({
                  format: id,
                  ...(id === "reel" && !draft.reelTrack
                    ? { reelTrack: DEFAULT_REEL_TRACK }
                    : {}),
                })
              }
            >
              <span
                className={styles.aspectIcon}
                style={{ aspectRatio: `${POST_WIDTH} / ${height}` }}
                aria-hidden
              />
              <span>
                {label}
                <small>
                  {POST_WIDTH} × {height}
                </small>
              </span>
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className={styles.designGroup}>
        <legend>Color theme</legend>
        <div className={styles.swatches}>
          {POST_THEMES.map(({ id, label, swatch }) => (
            <button
              type="button"
              key={id}
              aria-pressed={draft.themeId === id && !draft.backgroundImageUrl}
              onClick={() => patch({ themeId: id, backgroundImageUrl: "" })}
            >
              <span
                className={styles.swatch}
                style={{ "--nh-swatch": swatch } as CSSProperties}
                aria-hidden
              />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className={styles.designGroup}>
        <legend>Text layout</legend>
        <div className={styles.layouts}>
          {POST_LAYOUTS.map(({ id, label }) => (
            <button
              type="button"
              key={id}
              aria-pressed={draft.layout === id}
              onClick={() => patch({ layout: id })}
            >
              {label}
            </button>
          ))}
        </div>
      </fieldset>

      <label className={styles.toggle}>
        <input
          type="checkbox"
          checked={draft.showBrandMark}
          onChange={(event) => patch({ showBrandMark: event.target.checked })}
        />
        Show account handle on card
      </label>
    </>
  );
}
