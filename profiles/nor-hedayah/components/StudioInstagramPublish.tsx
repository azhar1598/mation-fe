"use client";

import { ImageIcon, LoaderCircle, Send, Video } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import { NOR_QURAN_DEFAULT_HANDLE } from "../brand";
import {
  NorQuranPublishError,
  prepareNorQuranInstagramMedia,
  publishNorQuranInstagramMedia,
} from "../lib/norHedayahApi";
import { formatPostCaption, parsePostHashtags } from "../lib/postCopy";
import type { NorHedayahPostDraft, PostAspect } from "../lib/postTemplate";
import { PostCardPreview } from "./PostCardPreview";
import styles from "./PostTemplateStudio.module.css";

const SESSION_KEY = "nor-quran-instagram-publish";
type PublishSession = { ticket: string; label: string };

function readSession(): PublishSession | null {
  try {
    const stored = JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? "null");
    if (typeof stored?.ticket === "string" && typeof stored.label === "string") return stored;
  } catch { /* The current tab can still hold the ticket in memory. */ }
  return null;
}

function persistSession(session: PublishSession | null) {
  try {
    if (session) sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else sessionStorage.removeItem(SESSION_KEY);
  } catch { /* Storage may be unavailable in the browser. */ }
}

type Props = {
  activeKey: string;
  draft: NorHedayahPostDraft;
  formatLabel: string;
  aspect: PostAspect;
  renderJpeg: () => Promise<string>;
  onOpen: () => void;
  onPublished: (message: string) => void;
};

export function StudioInstagramPublish({ activeKey, draft, formatLabel, aspect, renderJpeg, onOpen, onPublished }: Props) {
  const modal = useRef<HTMLDialogElement>(null);
  const publishTrigger = useRef<HTMLButtonElement>(null);
  const sessionRef = useRef<PublishSession | null>(null);
  const busyRef = useRef(false);
  const retryPause = useRef<AbortController | null>(null);
  const [session, setSession] = useState<PublishSession | null>(null);
  const [progress, setProgress] = useState("");
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState("");
  const titleId = useId();
  const story = draft.format === "story";
  const reel = draft.format === "reel";
  const track = draft.reelTrack;
  const caption = story ? "" : formatPostCaption(draft.caption, parsePostHashtags(draft.hashtags).tags);
  const altText = story || reel ? "" : draft.altText.trim();
  const validation = !draft.translationText.trim() && (draft.layout === "minimal" || !draft.arabicText.trim())
    ? "Add verse text before publishing."
    : caption.length > 2200 ? "Shorten the caption and hashtags to 2,200 characters."
      : altText.length > 1000 ? "Shorten the image alt text to 1,000 characters." : "";

  useEffect(() => () => retryPause.current?.abort(), []);

  function remember(next: PublishSession | null) {
    sessionRef.current = next;
    setSession(next);
    persistSession(next);
  }

  function open() {
    if (!sessionRef.current) {
      const saved = readSession();
      sessionRef.current = saved;
      setSession(saved);
    }
    setError("");
    onOpen();
    modal.current?.showModal();
  }

  function close() {
    if (busyRef.current && !retryPause.current) return;
    retryPause.current?.abort();
    modal.current?.close();
  }

  async function waitToCheck(seconds: number) {
    const pause = new AbortController();
    retryPause.current = pause;
    setWaiting(true);
    await new Promise<void>((resolve) => {
      const timer = window.setTimeout(resolve, seconds * 1000);
      pause.signal.addEventListener("abort", () => { window.clearTimeout(timer); resolve(); }, { once: true });
    });
    retryPause.current = null;
    setWaiting(false);
    return !pause.signal.aborted;
  }

  async function publish() {
    if (!activeKey || busyRef.current || (!sessionRef.current && validation)) return;
    busyRef.current = true;
    setError("");
    try {
      let prepared = sessionRef.current;
      if (!prepared) {
        const format = draft.format;
        setProgress(reel ? "Rendering the Reel…" : "Preparing the image…");
        const image = await renderJpeg();
        const { ticket } = await prepareNorQuranInstagramMedia(activeKey, {
          format, image, caption, altText, audioId: reel ? track?.id : undefined,
        });
        prepared = { ticket, label: `${formatLabel}${draft.reference.trim() ? ` · ${draft.reference.trim()}` : ""}` };
        remember(prepared);
      }
      for (let attempt = 0; attempt < 3; attempt++) {
        setProgress("Publishing to Instagram…");
        const result = await publishNorQuranInstagramMedia(activeKey, prepared.ticket);
        if (!result.processing) {
          remember(null);
          modal.current?.close();
          onPublished(result.warning || (result.alreadyPublished
            ? "Instagram confirmed this upload was already published."
            : "Published to Instagram."));
          return;
        }
        if (attempt === 2) throw new Error("Instagram is still processing the Reel. Use Retry publish to check the same upload later.");
        setProgress("Instagram is processing the Reel. We’ll check again in a minute.");
        if (!(await waitToCheck(result.retryAfterSeconds))) return;
      }
    } catch (failure) {
      if (failure instanceof NorQuranPublishError && failure.canStartOver) remember(null);
      setError(failure instanceof Error && failure.name !== "TimeoutError" && !(failure instanceof TypeError)
        ? failure.message
        : sessionRef.current
          ? "Instagram’s response was not confirmed. Retry this same publish session to check it."
          : "Could not prepare the image. Please try again.");
    } finally {
      busyRef.current = false;
      setProgress("");
    }
  }

  return (
    <>
      <button type="button" className={styles.primaryButton} ref={publishTrigger} onClick={open} aria-haspopup="dialog">
        <Send size={16} aria-hidden /> {reel ? "Publish Reel" : "Publish to Instagram"}
      </button>
      <dialog className={styles.publishDialog} ref={modal} aria-labelledby={titleId}
        onCancel={(event) => { event.preventDefault(); close(); }} onClose={() => publishTrigger.current?.focus()}>
        <header className={styles.publishHeader}>
          <span className={styles.publishIcon}><Send size={19} aria-hidden /></span>
          <div>
            <p className={styles.publishKicker}>Instagram</p>
            <h2 id={titleId}>{session ? "Resume publishing" : reel ? "Review your Reel" : "Review your post"}</h2>
          </div>
        </header>
        <div className={styles.publishBody} data-resume={Boolean(session)}>
          {!session ? (
            <div className={styles.publishArt} aria-label="Artwork being published">
              <PostCardPreview draft={draft} aspect={aspect} />
            </div>
          ) : null}
          <div className={styles.publishDetails}>
            <div>
              <p className={styles.publishKicker}>Account</p>
              <p className={styles.publishAccount}>{NOR_QURAN_DEFAULT_HANDLE}</p>
            </div>
            <p className={styles.publishFormat}>{reel && !session ? <Video size={14} aria-hidden /> : <ImageIcon size={14} aria-hidden />} {session?.label ?? formatLabel}</p>
            {session ? <p>Retry checks the existing upload before trying to publish it.</p> : validation ? (
              <p className={styles.publishError}>{validation}</p>
            ) : story ? <p>Only the image will be published to your Story.</p> : (
              <div>
                <p className={styles.publishKicker}>Caption</p>
                <p className={styles.publishCaption}>{caption || "No caption added."}</p>
              </div>
            )}
            {reel && !session && !validation ? (
              <>
                <p>A 10-second video of your card, shared to Instagram Reels and your feed.</p>
                <div>
                  <p className={styles.publishKicker}>Audio</p>
                  <p>{track ? `${track.title}${track.artist ? ` · ${track.artist}` : ""}` : "No audio selected. The Reel will be silent."}</p>
                </div>
              </>
            ) : null}
            {!activeKey ? <p className={styles.publishAccess}>Unlock admin in the sidebar to publish.</p> : null}
            {error ? <p className={styles.publishError} role="alert">{error}</p> : null}
          </div>
        </div>
        <footer className={styles.publishFooter}>
          {progress ? <p className={styles.publishProgress} role="status"><LoaderCircle size={15} aria-hidden /> {progress}</p> : null}
          <button type="button" className={styles.secondaryButton} disabled={Boolean(progress) && !waiting} onClick={close}>
            {waiting ? "Close and retry later" : "Close"}
          </button>
          <button type="button" className={styles.primaryButton} disabled={!activeKey || Boolean(progress) || Boolean(!session && validation)} onClick={() => void publish()}>
            {session ? "Retry publish" : story ? "Publish Story" : reel ? "Publish Reel" : "Publish now"}
          </button>
        </footer>
      </dialog>
    </>
  );
}
