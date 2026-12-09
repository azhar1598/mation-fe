"use client";

import { Eye } from "lucide-react";
import { useId, useRef, useState } from "react";

import type { NorHedayahPostDraft, PostAspect } from "../lib/postTemplate";
import { PostCardPreview } from "./PostCardPreview";
import { StudioPreviewZoom } from "./StudioPreviewZoom";
import styles from "./PostTemplateStudio.module.css";

export function StudioImagePreview({ draft, aspect, formatLabel, onOpen }: {
  draft: NorHedayahPostDraft;
  aspect: PostAspect;
  formatLabel: string;
  onOpen: () => void;
}) {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  return (
    <>
      <button
        ref={trigger}
        type="button"
        className={styles.secondaryButton}
        aria-haspopup="dialog"
        onClick={() => {
          onOpen();
          setOpen(true);
          dialog.current?.showModal();
        }}
      >
        <Eye size={16} aria-hidden /> Preview image
      </button>
      <dialog
        ref={dialog}
        className={styles.publishDialog}
        data-preview="image"
        aria-labelledby={titleId}
        onClose={() => {
          setOpen(false);
          trigger.current?.focus();
        }}
      >
        <header className={styles.publishHeader}>
          <span className={styles.publishIcon}><Eye size={19} aria-hidden /></span>
          <div>
            <p className={styles.publishKicker}>{formatLabel}</p>
            <h2 id={titleId}>Image preview</h2>
          </div>
        </header>
        {open ? (
          <div className={styles.publishBody} data-preview="image">
            <div className={styles.publishArt} data-preview="image">
              <StudioPreviewZoom aspect={aspect}>
                <PostCardPreview draft={draft} aspect={aspect} />
              </StudioPreviewZoom>
            </div>
          </div>
        ) : null}
        <footer className={styles.publishFooter}>
          <button type="button" className={styles.secondaryButton} onClick={() => dialog.current?.close()}>
            Close preview
          </button>
        </footer>
      </dialog>
    </>
  );
}
