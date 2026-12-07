"use client";

import { BookOpen, ChevronDown, Download, History, Lock, RotateCcw, Sparkles, Video } from "lucide-react";
import { toJpeg, toPng } from "html-to-image";
import { useEffect, useId, useRef, useState } from "react";

import { useAdmin } from "@/components/admin/AdminProvider";

import { NOR_QURAN_ASSET_PREFIX, NOR_QURAN_DEFAULT_HANDLE } from "../brand";
import {
  deleteNorHedayahPost,
  fetchNorHedayahPosts,
  logNorHedayahPost,
  suggestNorHedayahAyah,
  type NorHedayahPost,
  type NorQuranMusicTrack,
} from "../lib/norHedayahApi";
import {
  DEFAULT_POST_DRAFT,
  loadPostDraft,
  parseReferenceNumbers,
  POST_FORMATS,
  POST_WIDTH,
  savePostDraft,
  type NorHedayahPostDraft,
} from "../lib/postTemplate";
import { NorHedayahPostsTable } from "./NorHedayahPostsTable";
import { PostCardPreview } from "./PostCardPreview";
import { StudioCaptionPanel } from "./StudioCaptionPanel";
import { StudioDesignPanel } from "./StudioDesignPanel";
import { StudioInstagramPublish } from "./StudioInstagramPublish";
import { StudioPreviewZoom } from "./StudioPreviewZoom";
import { StudioReelMusic } from "./StudioReelMusic";
import { StudioReelPreview } from "./StudioReelPreview";
import styles from "./PostTemplateStudio.module.css";

const TABS = ["Content", "Design", "Caption"] as const;
type StudioTab = (typeof TABS)[number];
type Feedback = { kind: "ok" | "err"; text: string };
type HistoryData = {
  key: string;
  posts: NorHedayahPost[];
  usedCount: number;
  error?: string;
};

export function PostTemplateStudio() {
  const { activeKey } = useAdmin();
  const [draft, setDraft] = useState<NorHedayahPostDraft>(DEFAULT_POST_DRAFT);
  const [restored, setRestored] = useState(false);
  const [tab, setTab] = useState<StudioTab>("Content");
  const [audition, setAudition] = useState<NorQuranMusicTrack | null>(null);
  const [exportBusy, setExportBusy] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const [topic, setTopic] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [logBusy, setLogBusy] = useState(false);
  const [history, setHistory] = useState<HistoryData | null>(null);
  const [historyVersion, setHistoryVersion] = useState(0);
  const [deleteBusyId, setDeleteBusyId] = useState<string | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const tabId = useId();
  const format = POST_FORMATS.find(({ id }) => id === draft.format) ?? POST_FORMATS[0];
  const ledger = history?.key === activeKey ? history : null;

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setDraft(loadPostDraft());
      setRestored(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (restored) savePostDraft(draft);
  }, [draft, restored]);

  useEffect(() => {
    if (!activeKey) return;
    let cancelled = false;
    const unavailable = () => {
      if (!cancelled) {
        setHistory({
          key: activeKey,
          posts: [],
          usedCount: 0,
          error: "Could not load post history. Check the admin connection and try again.",
        });
      }
    };
    void fetchNorHedayahPosts(activeKey)
      .then((result) => {
        if (cancelled) return;
        if (result) setHistory({ key: activeKey, ...result });
        else unavailable();
      })
      .catch(unavailable);
    return () => { cancelled = true; };
  }, [activeKey, historyVersion]);

  useEffect(() => {
    if (feedback?.kind !== "ok") return;
    const timeout = window.setTimeout(() => setFeedback(null), 5000);
    return () => window.clearTimeout(timeout);
  }, [feedback]);

  const patch = (part: Partial<NorHedayahPostDraft>) =>
    setDraft((current) => ({ ...current, ...part }));
  const fail = (text: string) => setFeedback({ kind: "err", text });

  const selectTab = (next: StudioTab, focus = false) => {
    if (next !== "Caption") setAudition(null);
    setTab(next);
    if (focus) document.getElementById(`${tabId}-${next}`)?.focus();
  };

  const suggestAyah = async () => {
    if (!activeKey || aiBusy) return;
    setAiBusy(true);
    setFeedback(null);
    try {
      const result = await suggestNorHedayahAyah(activeKey, topic);
      if ("message" in result) return fail(result.message);
      const { ayah } = result;
      patch({
        arabicText: ayah.arabicText,
        translationText: ayah.translationText,
        reference: ayah.reference,
        surahNumber: ayah.surahNumber,
        ayahNumber: ayah.ayahNumber,
        layout: "ayah-card",
      });
      setFeedback({ kind: "ok", text: `Loaded ${ayah.reference}.` });
    } catch {
      fail("Could not reach the ayah suggestion service.");
    } finally {
      setAiBusy(false);
    }
  };

  const logPost = async () => {
    if (!activeKey || logBusy) return;
    const numbers = parseReferenceNumbers(draft.reference) ??
      (draft.surahNumber != null && draft.ayahNumber != null
        ? { surahNumber: draft.surahNumber, ayahNumber: draft.ayahNumber }
        : null);
    if (!numbers) return fail('Add a numbered reference such as “65:2” before logging.');
    setLogBusy(true);
    setFeedback(null);
    try {
      const result = await logNorHedayahPost(activeKey, {
        ...numbers,
        referenceLabel: draft.reference.trim(),
        arabicText: draft.arabicText,
        translationText: draft.translationText,
        platforms: ["instagram", "threads"],
        status: "posted",
      });
      if ("message" in result) return fail(result.message);
      setFeedback({ kind: "ok", text: `Logged ${result.post.referenceLabel}.` });
      setHistoryVersion((version) => version + 1);
    } catch {
      fail("Could not reach post history.");
    } finally {
      setLogBusy(false);
    }
  };

  const removePost = async (id: string) => {
    if (!activeKey || deleteBusyId) return;
    setDeleteBusyId(id);
    setFeedback(null);
    try {
      if (!(await deleteNorHedayahPost(activeKey, id))) return fail("Could not remove the logged post.");
      setHistoryVersion((version) => version + 1);
    } catch {
      fail("Could not reach post history.");
    } finally {
      setDeleteBusyId(null);
    }
  };

  const captureCard = async (jpeg = false) => {
    const card = cardRef.current;
    if (!card) throw new Error("The card preview is not ready.");
    await document.fonts.ready;
    const verse = card.querySelector<HTMLElement>("[data-card-verse]");
    if (verse && verse.scrollHeight > verse.clientHeight + 1) {
      throw new Error("The verse does not fit this canvas. Try a taller size or the translation-only layout.");
    }
    // Measure the artwork's layout size, not the zoomed preview's screen size.
    const { width, height } = getComputedStyle(card);
    const render = jpeg ? toJpeg : toPng;
    return render(card, {
      width: Number.parseFloat(width),
      height: Number.parseFloat(height),
      canvasWidth: POST_WIDTH,
      canvasHeight: format.height,
      pixelRatio: 1,
      includeQueryParams: true,
      quality: 0.92,
      style: { boxShadow: "none", borderRadius: "0" },
    });
  };

  const renderJpeg = async () => {
    const image = await captureCard(true);
    const prefix = "data:image/jpeg;base64,";
    if (!image.startsWith(prefix)) throw new Error("The browser could not render a JPEG for Instagram.");
    return image.slice(prefix.length);
  };

  const downloadPng = async () => {
    if (exportBusy) return;
    setExportBusy(true);
    setFeedback(null);
    try {
      const dataUrl = await captureCard();
      const link = document.createElement("a");
      const slug = draft.reference.replace(/[^\w]+/g, "-").replace(/^-|-$/g, "") || "post";
      link.download = `${NOR_QURAN_ASSET_PREFIX}-${slug}-${format.id}.png`;
      link.href = dataUrl;
      link.click();
    } catch (error) {
      fail(error instanceof Error && error.message.startsWith("The verse") ? error.message : "Could not export the PNG. Try again.");
    } finally {
      setExportBusy(false);
    }
  };

  return (
    <div className={styles.studio}>
      <header className={styles.heading}>
        <div>
          <p className={styles.eyebrow}>
            <strong>{NOR_QURAN_DEFAULT_HANDLE}</strong>
            <span className={styles.eyebrowChannels}>Instagram &amp; Threads</span>
          </p>
          <h1>Post studio</h1>
          <p>Create Quran verse cards, publish to Instagram, or download a PNG.</p>
        </div>
        <div className={styles.toolbar}>
          <button type="button" className={styles.quietButton} onClick={() => { setAudition(null); setDraft(DEFAULT_POST_DRAFT); }}>
            <RotateCcw size={15} aria-hidden /> Reset
          </button>
          <button type="button" className={styles.secondaryButton} disabled={exportBusy} onClick={() => void downloadPng()}>
            <Download size={16} aria-hidden /> {exportBusy ? "Exporting…" : "Download PNG"}
          </button>
          {draft.format === "reel" ? (
            <StudioReelPreview activeKey={activeKey} draft={draft} aspect={format.aspect} onOpen={() => setAudition(null)} />
          ) : (
            <button type="button" className={styles.secondaryButton} onClick={() => {
              patch({ format: "reel" });
              selectTab("Caption", true);
            }}>
              <Video size={16} aria-hidden /> Create Reel
            </button>
          )}
          <StudioInstagramPublish activeKey={activeKey} draft={draft} formatLabel={format.label} aspect={format.aspect}
            renderJpeg={renderJpeg} onOpen={() => setAudition(null)}
            onPublished={(text) => setFeedback({ kind: "ok", text })} />
        </div>
      </header>

      {feedback ? (
        <div className={styles.feedback} data-kind={feedback.kind} role={feedback.kind === "err" ? "alert" : "status"}>
          <span>{feedback.text}</span>
          <button type="button" className={styles.quietButton} onClick={() => setFeedback(null)}>Dismiss</button>
        </div>
      ) : null}

      <div className={styles.workspace}>
        <section className={styles.preview} aria-label="Live preview">
          <header className={styles.panelHeader}>
            <h2><span className={styles.liveDot} /> Live preview</h2>
            <button type="button" className={styles.dimensions} aria-label={`Change canvas size, currently ${format.label}, ${POST_WIDTH} by ${format.height}`} onClick={() => {
              selectTab("Design", true);
            }}>
              {format.label} <span>·</span> {POST_WIDTH} × {format.height}
              <ChevronDown size={13} aria-hidden />
            </button>
          </header>
          <div className={styles.stage}>
            <StudioPreviewZoom aspect={format.aspect}>
              <PostCardPreview ref={cardRef} draft={draft} aspect={format.aspect} />
            </StudioPreviewZoom>
          </div>
          <footer className={styles.stageCaption}>
            {format.id === "reel" ? "10-second Reel on publish" : "PNG"} <span /> {format.aspect} aspect ratio
          </footer>
        </section>

        <section className={styles.inspector} aria-label="Card editor">
          <div className={styles.tabs} role="tablist" aria-label="Editor controls" onKeyDown={(event) => {
            if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
            event.preventDefault();
            const direction = event.key === "ArrowRight" ? 1 : -1;
            const nextIndex = event.key === "Home" ? 0
              : event.key === "End" ? TABS.length - 1
                : (TABS.indexOf(tab) + direction + TABS.length) % TABS.length;
            const next = TABS[nextIndex];
            selectTab(next, true);
          }}>
            {TABS.map((item) => (
              <button
                type="button"
                key={item}
                id={`${tabId}-${item}`}
                role="tab"
                aria-controls={`${tabId}-panel-${item}`}
                aria-selected={tab === item}
                tabIndex={tab === item ? 0 : -1}
                onClick={() => selectTab(item)}
              >
                {item}
              </button>
            ))}
          </div>
          <div id={`${tabId}-panel-Content`} role="tabpanel" aria-labelledby={`${tabId}-Content`} className={styles.panel} hidden={tab !== "Content"}>
            <label className={styles.field}>
              <span>Arabic text</span>
              <textarea lang="ar" dir="rtl" rows={2} className={styles.arabicInput} value={draft.arabicText} onChange={(event) => patch({ arabicText: event.target.value })} />
            </label>
            <label className={styles.field}>
              <span>English translation</span>
              <textarea rows={3} value={draft.translationText} onChange={(event) => patch({ translationText: event.target.value })} />
            </label>
            <div className={styles.fieldPair}>
              <label className={styles.field}>
                <span>Verse reference</span>
                <input value={draft.reference} placeholder="At-Talaq 65:2" onChange={(event) => {
                  const reference = event.target.value;
                  const numbers = parseReferenceNumbers(reference);
                  patch({
                    reference,
                    surahNumber: numbers?.surahNumber ?? null,
                    ayahNumber: numbers?.ayahNumber ?? null,
                  });
                }} />
              </label>
              <label className={styles.field}>
                <span>Account handle</span>
                <input value={draft.handle} placeholder={NOR_QURAN_DEFAULT_HANDLE} autoCapitalize="none" spellCheck={false}
                  onChange={(event) => patch({ handle: event.target.value })} />
              </label>
            </div>
            {activeKey ? (
              <form className={styles.suggestion} onSubmit={(event) => { event.preventDefault(); void suggestAyah(); }}>
                <label className={styles.field}>
                  <span><Sparkles size={14} aria-hidden /> Ayah suggestion</span>
                  <input value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="Optional topic, e.g. patience" />
                </label>
                <button className={styles.secondaryButton} type="submit" disabled={aiBusy}>{aiBusy ? "Finding an ayah…" : "Suggest ayah"}</button>
              </form>
            ) : (
              <p className={styles.accessNote}><Lock size={14} aria-hidden /> Unlock admin in the sidebar to use AI suggestions.</p>
            )}
          </div>
          <div id={`${tabId}-panel-Design`} role="tabpanel" aria-labelledby={`${tabId}-Design`} className={styles.panel} hidden={tab !== "Design"}>
            <StudioDesignPanel draft={draft} patch={patch} />
          </div>
          <div id={`${tabId}-panel-Caption`} role="tabpanel" aria-labelledby={`${tabId}-Caption`} className={styles.panel} hidden={tab !== "Caption"}>
            <StudioCaptionPanel activeKey={activeKey} draft={draft} patch={patch} music={draft.format === "reel" ? (
              <StudioReelMusic activeKey={activeKey} selected={draft.reelTrack} onSelect={(reelTrack) => patch({ reelTrack })}
                audition={audition} onAudition={setAudition} />
            ) : null} />
          </div>
        </section>
      </div>

      <section className={styles.history}>
        <header className={styles.historyHeader}>
          <div>
            <h2><History size={17} aria-hidden /> Post history</h2>
            <p>Log published ayahs here so future suggestions don&apos;t repeat them.</p>
          </div>
          {activeKey ? (
            <div className={styles.toolbar}>
              {ledger && !ledger.error ? <span className={styles.historyCount}>{ledger.usedCount} logged</span> : null}
              <button type="button" className={styles.secondaryButton} disabled={logBusy} onClick={() => void logPost()}>
                {logBusy ? "Saving…" : "Log as posted"}
              </button>
            </div>
          ) : null}
        </header>
        {!activeKey ? (
          <div className={styles.historyEmpty}><BookOpen size={18} aria-hidden /> Unlock admin to view or log published ayahs.</div>
        ) : ledger?.error ? (
          <div className={styles.historyEmpty}>
            {ledger.error}
            <button type="button" className={styles.secondaryButton} onClick={() => setHistoryVersion((version) => version + 1)}>Retry</button>
          </div>
        ) : (
          <NorHedayahPostsTable posts={ledger?.posts ?? []} loading={!ledger} onDelete={(id) => void removePost(id)} deleteBusyId={deleteBusyId} />
        )}
      </section>
    </div>
  );
}
