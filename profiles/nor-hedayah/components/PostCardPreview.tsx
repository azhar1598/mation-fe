"use client";

import { forwardRef } from "react";

import type { NorHedayahPostDraft, PostAspect } from "../lib/postTemplate";
import styles from "./PostTemplateStudio.module.css";

export const PostCardPreview = forwardRef<HTMLDivElement, { draft: NorHedayahPostDraft; aspect: PostAspect }>(
  function PostCardPreview({ draft, aspect }, ref) {
    const arabic = draft.layout === "ayah-card" ? draft.arabicText.trim() : "";
    const translation = draft.translationText.trim();
    const reference = draft.reference.trim();
    const handle = draft.showBrandMark ? draft.handle.trim().replace(/^@+/, "").trim().toLowerCase() : "";
    const density = arabic.length + translation.length;

    return (
      <div className={styles.cardFrame} data-aspect={aspect}>
        <div
          ref={ref}
          className={styles.postCard}
          data-aspect={aspect}
          data-format={draft.format}
          data-theme={draft.themeId}
          data-density={density > 280 ? "compact" : density > 150 ? "medium" : "regular"}
          data-layout={draft.layout}
        >
          <div className={styles.cardBorder} aria-hidden />
          <div className={styles.cardHeader}>
            <span className={styles.ornament} lang="ar">﷽</span>
          </div>
          <div className={styles.cardVerse} data-card-verse>
            {arabic ? <p className={styles.cardArabic} lang="ar" dir="rtl">{arabic}</p> : null}
            {arabic && translation ? <span className={styles.cardDivider} aria-hidden>✦</span> : null}
            {translation ? <p className={styles.cardTranslation}>{translation}</p> : null}
          </div>
          {reference || handle ? (
            <footer className={styles.cardFoot}>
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