"use client";

import { Minus, Plus } from "lucide-react";
import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

import type { PostAspect } from "../lib/postTemplate";
import styles from "./PostTemplateStudio.module.css";

const ASPECT_RATIO: Record<PostAspect, number> = { "1:1": 1, "4:5": 4 / 5, "9:16": 9 / 16 };
const FIT = 100;
const MAX_ZOOM = 300;
const ZOOM_STEP = 25;

export function StudioPreviewZoom({ aspect, children }: { aspect: PostAspect; children: ReactNode }) {
  const [zoom, setZoom] = useState(FIT);
  const viewport = useRef<HTMLDivElement>(null);
  const viewportId = useId();
  const zoomed = zoom > FIT;

  useLayoutEffect(() => {
    const element = viewport.current;
    if (!element) return;
    element.scrollTo({
      left: (element.scrollWidth - element.clientWidth) / 2,
      top: (element.scrollHeight - element.clientHeight) / 2,
    });
  }, [zoom, aspect]);

  return (
    <div className={styles.previewZoom} style={{
      "--preview-ratio": ASPECT_RATIO[aspect],
      "--preview-scale": zoom / FIT,
    } as CSSProperties}>
      <div id={viewportId} ref={viewport} className={styles.zoomViewport} data-zoomed={zoomed}
        role={zoomed ? "region" : undefined} aria-label={zoomed ? "Scrollable artwork" : undefined} tabIndex={zoomed ? 0 : undefined}>
        <div className={styles.zoomBounds}>
          <div className={styles.zoomArtwork}>{children}</div>
        </div>
      </div>
      <div className={styles.zoomControls} role="group" aria-label="Preview zoom">
        <button type="button" aria-label="Zoom out" aria-controls={viewportId} disabled={!zoomed}
          onClick={() => setZoom((current) => Math.max(FIT, current - ZOOM_STEP))}>
          <Minus size={15} aria-hidden />
        </button>
        <button type="button" aria-label={`Reset preview zoom to fit, currently ${zoom}%`} aria-controls={viewportId}
          title="Fit preview" onClick={() => setZoom(FIT)}>
          {zoom}%
        </button>
        <button type="button" aria-label="Zoom in" aria-controls={viewportId} disabled={zoom >= MAX_ZOOM}
          onClick={() => setZoom((current) => Math.min(MAX_ZOOM, current + ZOOM_STEP))}>
          <Plus size={15} aria-hidden />
        </button>
        <output className={styles.zoomStatus} aria-live="polite">{zoom}% zoom.{zoomed ? " Scroll to pan." : ""}</output>
      </div>
    </div>
  );
}
