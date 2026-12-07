"use client";

import { forwardRef } from "react";

import { NOR_QURAN_BRAND_NAME } from "../brand";
import type { NorHedayahPostDraft, PostAspect } from "../lib/postTemplate";
import styles from "./PostTemplateStudio.module.css";

export const PostCardPreview = forwardRef<HTMLDivElement, { draft: NorHedayahPostDraft; aspect: PostAspect }>(
  function PostCardPreview({ draft, aspect }, ref) {
    const arabic = draft.layout === "ayah-card" ? draft.arabicText.trim() : "";
    const translation = draft.translationText.trim();
    const density = arabic.length + translation.length;

    return (
      <div className={styles.cardFrame} data-aspect={aspect}>
        <div
          ref={ref}
          className={styles.postCard}
          data-aspect={aspect}
          data-theme={draft.themeId}
          data-density={density > 360 ? "compact" : density > 190 ? "medium" : "regular"}
          data-layout={draft.layout}
        >
          <div className={styles.cardBorder} aria-hidden />
          <div className={styles.cardHeader}>
            <span className={styles.ornament} lang="ar">﷽</span>
            {draft.showBrandMark ? <span className={styles.cardBrand}>{NOR_QURAN_BRAND_NAME}</span> : null}
          </div>
          <div className={styles.cardVerse} data-card-verse>
            {arabic ? <p className={styles.cardArabic} lang="ar" dir="rtl">{arabic}</p> : null}
            {arabic && translation ? <span className={styles.cardDivider} aria-hidden>✦</span> : null}
            {translation ? <p className={styles.cardTranslation}>{translation}</p> : null}
          </div>
          <footer className={styles.cardFoot}>
            {draft.reference.trim() ? <p>{draft.reference.trim()}</p> : null}
            {draft.handle.trim() ? <p>{draft.handle.trim()}</p> : null}
          </footer>
        </div>
      </div>
    );
  },
);