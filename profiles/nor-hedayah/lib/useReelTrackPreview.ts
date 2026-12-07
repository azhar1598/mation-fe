"use client";

import { useEffect, useState } from "react";

import { fetchNorQuranMusicPreview } from "./norHedayahApi";

type Preview = { trackId: string; src?: string; error?: string };

export function useReelTrackPreview(activeKey: string, trackId?: string) {
  const [preview, setPreview] = useState<Preview>();

  useEffect(() => {
    if (!activeKey || !trackId) return;
    const controller = new AbortController();
    let url = "";
    void fetchNorQuranMusicPreview(activeKey, trackId, controller.signal).then((blob) => {
      if (controller.signal.aborted) return;
      url = URL.createObjectURL(blob);
      setPreview({ trackId, src: url });
    }).catch((failure) => {
      if (controller.signal.aborted) return;
      const error = failure instanceof Error && failure.name !== "TimeoutError" && !(failure instanceof TypeError)
        ? failure.message : "Could not load this audio preview.";
      setPreview({ trackId, error });
    });
    return () => {
      controller.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [activeKey, trackId]);

  return activeKey && preview?.trackId === trackId ? preview : undefined;
}
