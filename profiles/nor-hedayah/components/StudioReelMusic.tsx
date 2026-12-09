"use client";

import { Headphones, Music2, Search } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import {
  searchNorQuranInstagramMusic,
  type NorQuranAudioType,
  type NorQuranMusicTrack,
} from "../lib/norHedayahApi";
import { DEFAULT_REEL_TRACK } from "../lib/postTemplate";
import { useReelTrackPreview } from "../lib/useReelTrackPreview";
import styles from "./PostTemplateStudio.module.css";

type Props = {
  activeKey: string;
  selected: NorQuranMusicTrack | null;
  onSelect: (track: NorQuranMusicTrack | null) => void;
  audition: NorQuranMusicTrack | null;
  onAudition: (track: NorQuranMusicTrack | null) => void;
};

type Results = {
  query: string;
  type: NorQuranAudioType;
  tracks: NorQuranMusicTrack[];
  nextCursor: string | null;
};

function TrackPreview({ activeKey, track }: { activeKey: string; track: NorQuranMusicTrack }) {
  const { src, error } = useReelTrackPreview(activeKey, track.id) ?? {};
  const [playbackError, setPlaybackError] = useState("");
  const audio = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const element = audio.current;
    return () => element?.pause();
  }, [src]);

  return (
    <div className={styles.reelPreview}>
      <p><strong>Preview: {track.title}</strong></p>
      {error || playbackError ? <p className={styles.publishError} role="alert">{error || playbackError}</p> : src ? (
        <audio ref={audio} aria-label={`Play preview of ${track.title}`} controls autoPlay src={src}
          onError={() => setPlaybackError("This browser could not play the preview. Try another track.")} />
      ) : <p role="status">Loading preview…</p>}
    </div>
  );
}

export function StudioReelMusic({ activeKey, selected, onSelect, audition, onAudition }: Props) {
  const [query, setQuery] = useState(DEFAULT_REEL_TRACK.title);
  const [type, setType] = useState<NorQuranAudioType>("music");
  const [results, setResults] = useState<Results | null>(null);
  const [loading, setLoading] = useState<"search" | "more" | null>(null);
  const [error, setError] = useState("");
  const fieldId = useId();
  const disabled = !activeKey;
  const usingDefault = selected?.id === DEFAULT_REEL_TRACK.id;

  async function search(searchQuery: string, searchType: NorQuranAudioType, after?: string) {
    if (!activeKey || loading || disabled) return;
    setLoading(after ? "more" : "search");
    setError("");
    if (!after) {
      setResults(null);
      onAudition(null);
    }
    try {
      const { tracks, nextCursor } = await searchNorQuranInstagramMusic(activeKey, searchQuery, searchType, after);
      const existing = after ? results?.tracks ?? [] : [];
      const ids = new Set(existing.map((track) => track.id));
      const added = tracks.filter((track) => !ids.has(track.id));
      setResults({
        query: searchQuery,
        type: searchType,
        tracks: [...existing, ...added],
        nextCursor: nextCursor !== after && added.length ? nextCursor : null,
      });
    } catch (failure) {
      setError(failure instanceof Error && failure.name !== "TimeoutError" && !(failure instanceof TypeError)
        ? failure.message : "Could not load audio from Meta. Try again.");
    } finally {
      setLoading(null);
    }
  }

  function previewButton(track: NorQuranMusicTrack) {
    const isOpen = audition?.id === track.id;
    return (
      <button type="button" className={styles.reelPreviewButton} aria-expanded={isOpen}
        aria-label={`${isOpen ? "Close preview of" : "Preview"} ${track.title}`}
        onClick={() => onAudition(isOpen ? null : track)} disabled={disabled}>
        <Headphones size={14} aria-hidden /> {isOpen ? "Close" : "Preview"}
      </button>
    );
  }

  return (
    <div className={styles.reelMusic}>
      <label className={styles.publishKicker} htmlFor={fieldId}><Music2 size={14} aria-hidden /> Reel music</label>
      <p>{disabled ? "Unlock admin in the sidebar to browse music." : "Meta’s catalog has a different selection from the Instagram app."}</p>
      <form className={styles.reelMusicSearch} onSubmit={(event) => {
        event.preventDefault();
        void search(query.trim(), type);
      }}>
        <select aria-label="Audio catalog" value={type} onChange={(event) => {
          const next = event.target.value as NorQuranAudioType;
          setType(next);
          if (results) void search(query.trim(), next);
        }} disabled={disabled || Boolean(loading)}>
          <option value="music">Music</option>
          <option value="original_sound">Original sounds</option>
        </select>
        <div>
          <input id={fieldId} value={query} onChange={(event) => setQuery(event.target.value)}
            placeholder={type === "music" ? "Track or artist" : "Sound or creator"} maxLength={100} disabled={disabled} />
          <button type="submit" className={styles.secondaryButton} disabled={disabled || Boolean(loading)}>
            <Search size={14} aria-hidden /> {query.trim() ? "Search" : "Browse"}
          </button>
        </div>
      </form>
      {loading ? <p role="status">{loading === "more" ? "Loading more results…" : "Searching Meta’s audio catalog…"}</p> : null}
      {error ? <p className={styles.publishError} role="alert">{error}</p> : null}
      {audition && !disabled ? <TrackPreview key={audition.id} activeKey={activeKey} track={audition} /> : null}
      {results?.tracks.length ? (
        <>
          <p role="status">{results.tracks.length} {results.tracks.length === 1 ? "result" : "results"}{results.query ? ` for “${results.query}”` : ""}</p>
          <div className={styles.reelTracks} role="group" aria-label="Audio results">
            {results.tracks.map((track) => (
              <div key={track.id} className={styles.reelTrack}>
                <label>
                  <input type="radio" name={`${fieldId}-track`} checked={selected?.id === track.id}
                    onChange={() => onSelect(track)} disabled={disabled} />
                  <span><strong>{track.title}</strong>{track.artist ? <small>{track.artist}</small> : null}</span>
                </label>
                {track.hasPreview ? previewButton(track) : <small>No preview</small>}
              </div>
            ))}
          </div>
          {results.nextCursor ? (
            <button type="button" className={styles.secondaryButton} disabled={disabled || Boolean(loading)}
              onClick={() => void search(results.query, results.type, results.nextCursor ?? undefined)}>
              Load more
            </button>
          ) : null}
        </>
      ) : results && !loading ? <p>No results. Try another spelling, the artist or creator name, or switch catalogs.</p> : null}
      {selected ? (
        <div className={styles.reelSelection}>
          <p>
            Selected: <strong>{selected.title}</strong>
            {selected.artist ? ` · ${selected.artist}` : ""}
            {usingDefault ? " (default)" : ""}
          </p>
          {usingDefault ? (
            <button type="button" className={styles.textButton} onClick={() => onSelect(null)}>Remove track</button>
          ) : (
            <button type="button" className={styles.textButton} onClick={() => onSelect(DEFAULT_REEL_TRACK)}>
              Use default track
            </button>
          )}
          {selected.hasPreview && !results?.tracks.some((track) => track.id === selected.id) ? previewButton(selected) : null}
        </div>
      ) : (
        <div className={styles.reelSelection}>
          <p>No music selected. The Reel will be silent.</p>
          <button type="button" className={styles.textButton} onClick={() => onSelect(DEFAULT_REEL_TRACK)}>
            Use default: {DEFAULT_REEL_TRACK.title} · {DEFAULT_REEL_TRACK.artist}
          </button>
        </div>
      )}
    </div>
  );
}
