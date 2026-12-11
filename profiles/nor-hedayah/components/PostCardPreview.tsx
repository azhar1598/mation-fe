"use client";

import { forwardRef } from "react";

import {
  POST_PHOTO_FILTERS,
  type NorHedayahPostDraft,
  type PostAspect,
} from "../lib/postTemplate";
import styles from "./PostTemplateStudio.module.css";

export const PostCardPreview = forwardRef<HTMLDivElement, { draft: NorHedayahPostDraft; aspect: PostAspect }>(
  function PostCardPreview({ draft, aspect }, ref) {
    const arabic = draft.layout === "ayah-card" ? draft.arabicText.trim() : "";
    const translation = draft.translationText.trim();
    const reference = draft.reference.trim();
    const handle = draft.showBrandMark ? draft.handle.trim().replace(/^@+/, "").trim().toLowerCase() : "";
    const density = arabic.length + translation.length;

    const activeFilter =
      POST_PHOTO_FILTERS.find((f) => f.id === draft.backgroundFilter)?.cssFilter ?? "none";

    return (
      <div className={styles.cardFrame} data-aspect={aspect}>
        <div
          ref={ref}
          className={styles.postCard}
          data-aspect={aspect}
          data-format={draft.format}
          data-theme={draft.themeId}
          data-template={draft.templateStyle}
          data-has-photo={draft.backgroundImageUrl ? "true" : undefined}
          data-density={density > 280 ? "compact" : density > 150 ? "medium" : "regular"}
          data-layout={draft.layout}
          style={!draft.backgroundImageUrl && activeFilter !== "none" ? { filter: activeFilter } : undefined}
        >
          {draft.backgroundImageUrl ? (
            <>
              <img
                src={draft.backgroundImageUrl}
                alt=""
                className={styles.cardBgImage}
                style={{
                  filter: activeFilter,
                  transform: draft.backgroundFilter === "blur" ? "scale(1.06)" : undefined,
                }}
                aria-hidden
              />
              <div
                className={styles.cardBgScrim}
                style={{ opacity: draft.backgroundDim }}
                aria-hidden
              />
            </>
          ) : null}
          <div className={styles.cardBorder} aria-hidden />
          <div className={styles.cardHeader}>
            <span className={styles.ornament} lang="ar">﷽</span>
            {draft.stickers.length > 0 && draft.stickerPosition === "top" ? (
              <div className={styles.cardStickers}>
                {draft.stickers.map((s) => (
                  <span key={s.id} className={styles.cardSticker} data-style={s.style}>
                    {s.label}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
          <div className={styles.cardVerse} data-card-verse>
            {arabic ? <p className={styles.cardArabic} lang="ar" dir="rtl">{arabic}</p> : null}
            {arabic && translation ? <span className={styles.cardDivider} aria-hidden>✦</span> : null}
            {translation ? <p className={styles.cardTranslation}>{translation}</p> : null}
          </div>
          {reference || handle || (draft.stickers.length > 0 && draft.stickerPosition === "bottom") ? (
            <footer className={styles.cardFoot}>
              {draft.stickers.length > 0 && draft.stickerPosition === "bottom" ? (
                <div className={styles.cardStickers}>
                  {draft.stickers.map((s) => (
                    <span key={s.id} className={styles.cardSticker} data-style={s.style}>
                      {s.label}
                    </span>
                  ))}
                </div>
              ) : null}
              {reference ? <p className={styles.cardReference}>{reference}</p> : null}
              {handle ? (
                <p className={styles.cardHandle} dir="ltr">
                  <span>@{handle}</span>
                </p>
              ) : null}
            </footer>
          ) : null}
        </div>
      </div>
    );
  },
);