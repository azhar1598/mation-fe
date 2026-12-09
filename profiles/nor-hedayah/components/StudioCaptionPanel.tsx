"use client";

import { Copy, Sparkles } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

import { generateNorHedayahPostCopy } from "../lib/norHedayahApi";
import {
  appendPostHashtags,
  buildCardAltText,
  buildVerseCaption,
  buildVersePostCopy,
  formatPostCaption,
  parsePostHashtags,
  STARTER_HASHTAGS,
  type GeneratedPostCopy,
  type VerseSource,
} from "../lib/postCopy";
import type { NorHedayahPostDraft } from "../lib/postTemplate";
import styles from "./PostTemplateStudio.module.css";

type Props = {
  activeKey: string;
  draft: NorHedayahPostDraft;
  patch: (part: Partial<NorHedayahPostDraft>) => void;
  music?: ReactNode;
};

const COPY_LABELS = {
  caption: "Caption",
  description: "Description",
  altText: "Alt text",
};
type CopyTarget = keyof typeof COPY_LABELS;

function verseKeyOf(draft: Pick<NorHedayahPostDraft, "arabicText" | "translationText" | "reference">) {
  return [draft.arabicText.trim(), draft.translationText.trim(), draft.reference.trim()].join("\n");
}

function withReference(text: string, reference: string) {
  return reference && !text.includes(reference) ? `${text}\n\n— ${reference}` : text;
}

function copyFromSource(source: VerseSource, aiCopy: GeneratedPostCopy | null, layout: NorHedayahPostDraft["layout"]) {
  const fallback = buildVersePostCopy(source);
  if (!fallback) return null;
  const tags = aiCopy?.hashtags ?? fallback.hashtags;
  return {
    caption: aiCopy ? withReference(aiCopy.caption, source.reference) : fallback.caption,
    description: aiCopy ? withReference(aiCopy.description, source.reference) : fallback.description,
    hashtags: appendPostHashtags("", tags),
    altText: buildCardAltText({ ...source, layout }),
  };
}

export function StudioCaptionPanel({ activeKey, draft, patch, music }: Props) {
  const [notice, setNotice] = useState("");
  const [generationNotice, setGenerationNotice] = useState("");
  const [manualCopy, setManualCopy] = useState<CopyTarget | null>(null);
  const [generating, setGenerating] = useState(false);
  const fallbackRef = useRef<HTMLTextAreaElement>(null);
  const latest = useRef({ draft, activeKey });
  const seenVerse = useRef<string | null>(null);
  const requestId = useRef(0);
  const hashtagHelpId = useId();
  const hashtags = parsePostHashtags(draft.hashtags);
  const withStarterTags = appendPostHashtags(draft.hashtags, STARTER_HASHTAGS);
  const copyText = {
    caption: formatPostCaption(draft.caption, hashtags.tags),
    description: draft.description.trim() ? formatPostCaption(draft.description, hashtags.tags) : "",
    altText: draft.altText.trim(),
  };
  const verseCaption = buildVerseCaption(draft);
  const cardAltText = buildCardAltText(draft);
  const hasVerse = Boolean(draft.arabicText.trim() || draft.translationText.trim());
  const verseKey = verseKeyOf(draft);

  useEffect(() => {
    latest.current = { draft, activeKey };
  }, [draft, activeKey]);

  useEffect(() => {
    if (!manualCopy) return;
    fallbackRef.current?.focus();
    fallbackRef.current?.select();
  }, [manualCopy]);

  const edit = (part: Partial<NorHedayahPostDraft>) => {
    setNotice("");
    setGenerationNotice("");
    setManualCopy(null);
    patch(part);
  };

  const applyCopy = async (source: VerseSource, mode: "auto" | "manual") => {
    const fallback = buildVersePostCopy(source);
    if (!fallback) return;
    const id = ++requestId.current;
    if (mode === "manual") {
      setGenerating(true);
      setManualCopy(null);
      setNotice("");
      setGenerationNotice("");
    }

    try {
      const aiCopy = activeKey
        ? await generateNorHedayahPostCopy(activeKey, source).catch(() => null)
        : null;
      if (id !== requestId.current) return;

      const current = latest.current;
      if (verseKeyOf(current.draft) !== verseKeyOf(source)) return;

      const next = copyFromSource(source, aiCopy, current.draft.layout);
      if (!next) return;
      patch(next);
      seenVerse.current = verseKeyOf(source);
      if (mode === "manual") {
        setGenerationNotice(activeKey && !aiCopy
          ? "AI unavailable. Drafted copy directly from the verse."
          : "Caption, description, and hashtags drafted from the verse.");
      } else {
        setGenerationNotice(activeKey && !aiCopy
          ? "Updated post copy from the ayah (offline draft)."
          : "Updated caption, description, and hashtags from the ayah.");
      }
    } finally {
      if (mode === "manual" && id === requestId.current) setGenerating(false);
    }
  };

  useEffect(() => {
    const source: VerseSource = {
      arabicText: draft.arabicText.trim(),
      translationText: draft.translationText.trim(),
      reference: draft.reference.trim(),
    };
    if (!buildVersePostCopy(source)) return;

    const previous = seenVerse.current;
    const hasCopy = Boolean(draft.caption.trim() || draft.description.trim() || draft.hashtags.trim());
    if (previous === verseKey) return;
    if (previous === null && hasCopy) {
      seenVerse.current = verseKey;
      return;
    }

    const timer = window.setTimeout(() => {
      void applyCopy(source, "auto");
    }, 450);
    return () => window.clearTimeout(timer);
    // Only the ayah identity should trigger automatic copy refresh.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [verseKey, activeKey]);

  const copy = async (target: CopyTarget) => {
    const text = copyText[target];
    if (!text) return;
    setNotice("");
    try {
      await navigator.clipboard.writeText(text);
      setManualCopy(null);
      setNotice(`${COPY_LABELS[target]} copied.`);
    } catch {
      setManualCopy(target);
      setNotice("Clipboard unavailable. Copy from the field below.");
    }
  };

  const generate = () => {
    void applyCopy({
      arabicText: draft.arabicText.trim(),
      translationText: draft.translationText.trim(),
      reference: draft.reference.trim(),
    }, "manual");
  };

  return (
    <>
      <div className={styles.suggestion}>
        <p className={styles.copyNote}>
          Caption, description, and hashtags update automatically when the ayah changes. You can also regenerate them here.
        </p>
        <button type="button" className={styles.primaryButton} disabled={!hasVerse || generating} onClick={generate}>
          <Sparkles size={14} aria-hidden />
          {generating ? "Generating…" : "Regenerate post copy"}
        </button>
        <p role="status" className={styles.copyStatus}>{generationNotice}</p>
      </div>

      <div className={styles.copyGroup}>
        <div className={styles.copyLabelRow}>
          <label htmlFor={`${hashtagHelpId}-caption`}>Caption</label>
          <button type="button" className={styles.textButton} disabled={!verseCaption} onClick={() => edit({ caption: verseCaption })}>
            Use verse text
          </button>
        </div>
        <div className={styles.field}>
          <textarea id={`${hashtagHelpId}-caption`} rows={3} value={draft.caption} onChange={(event) => edit({ caption: event.target.value })} placeholder="Write a short caption…" />
        </div>
      </div>

      {music}

      <div className={styles.copyGroup}>
        <div className={styles.copyLabelRow}>
          <label htmlFor={`${hashtagHelpId}-tags`}>Hashtags</label>
          <button
            type="button"
            className={styles.textButton}
            disabled={withStarterTags === draft.hashtags.trim()}
            onClick={() => edit({ hashtags: withStarterTags })}
          >
            Add starter tags
          </button>
        </div>
        <div className={styles.field}>
          <textarea id={`${hashtagHelpId}-tags`} aria-describedby={hashtagHelpId} rows={2} value={draft.hashtags} onChange={(event) => edit({ hashtags: event.target.value })} placeholder="#Quran #Ayah" spellCheck={false} />
        </div>
        <p id={hashtagHelpId} className={styles.copyNote}>
          Separate tags with spaces or commas. A leading # is optional.
        </p>
        {hashtags.invalidCount > 0 ? (
          <p className={styles.copyWarning}>Tags with punctuation or symbols other than underscores won’t be copied.</p>
        ) : null}
      </div>

      <div className={styles.copyLabelRow}>
        <button type="button" className={styles.secondaryButton} disabled={!copyText.caption} onClick={() => void copy("caption")}>
          <Copy size={14} aria-hidden /> Copy caption
        </button>
        <span className={styles.copyNote}>Includes {hashtags.tags.length} {hashtags.tags.length === 1 ? "hashtag" : "hashtags"}</span>
      </div>

      <div className={`${styles.copyGroup} ${styles.altTextGroup}`}>
        <div className={styles.copyLabelRow}>
          <label htmlFor={`${hashtagHelpId}-description`}>Post description</label>
        </div>
        <div className={styles.field}>
          <textarea id={`${hashtagHelpId}-description`} rows={4} value={draft.description} onChange={(event) => edit({ description: event.target.value })} placeholder="Write a longer version of the post text…" />
        </div>
        <button type="button" className={styles.secondaryButton} disabled={!copyText.description} onClick={() => void copy("description")}>
          <Copy size={14} aria-hidden /> Copy description
        </button>
        <p className={styles.copyNote}>A longer alternative to the caption. Copy includes your hashtags.</p>
      </div>

      <div className={`${styles.copyGroup} ${styles.altTextGroup}`}>
        <div className={styles.copyLabelRow}>
          <label htmlFor={`${hashtagHelpId}-alt`}>Image alt text <span>Optional</span></label>
          <button type="button" className={styles.textButton} disabled={!cardAltText} onClick={() => edit({ altText: cardAltText })}>
            Use card text
          </button>
        </div>
        <div className={styles.field}>
          <textarea id={`${hashtagHelpId}-alt`} rows={2} value={draft.altText} onChange={(event) => edit({ altText: event.target.value })} placeholder="Describe the card for people using screen readers…" />
        </div>
        <button type="button" className={styles.secondaryButton} disabled={!copyText.altText} onClick={() => void copy("altText")}>
          <Copy size={14} aria-hidden /> Copy alt text
        </button>
      </div>

      <p role="status" className={styles.copyStatus}>{notice}</p>
      {manualCopy ? (
        <label className={styles.field}>
          <span>{COPY_LABELS[manualCopy]} to copy</span>
          <textarea ref={fallbackRef} readOnly rows={3} value={copyText[manualCopy]} />
        </label>
      ) : null}
    </>
  );
}
