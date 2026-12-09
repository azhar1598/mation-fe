import { NOR_QURAN_BRAND_HASHTAG, NOR_QURAN_DEFAULT_HANDLE } from "../brand";
import type { NorQuranMusicTrack } from "./norHedayahApi";

export type PostAspect = "1:1" | "4:5" | "9:16";
export type PostFormatId = "square" | "post" | "story" | "reel";

export type PostThemeId = "hedayah-green" | "night" | "paper" | "gold";

export type PostLayoutId = "ayah-card" | "minimal";

export type NorHedayahPostDraft = {
  layout: PostLayoutId;
  format: PostFormatId;
  themeId: PostThemeId;
  arabicText: string;
  translationText: string;
  reference: string;
  handle: string;
  showBrandMark: boolean;
  surahNumber: number | null;
  ayahNumber: number | null;
  caption: string;
  description: string;
  hashtags: string;
  altText: string;
  reelTrack: NorQuranMusicTrack | null;
};

export function parseReferenceNumbers(
  reference: string,
): { surahNumber: number; ayahNumber: number } | null {
  const m = reference.match(/(\d{1,3})\s*:\s*(\d{1,3})/);
  if (!m) return null;
  const surahNumber = Number(m[1]);
  const ayahNumber = Number(m[2]);
  if (surahNumber < 1 || surahNumber > 114 || ayahNumber < 1) return null;
  return { surahNumber, ayahNumber };
}

/** Default Instagram catalog track for Reels. */
export const DEFAULT_REEL_TRACK: NorQuranMusicTrack = {
  id: "632269391951772",
  title: "The Pearly Gates",
  artist: "Brent Bourgeois",
  hasPreview: true,
};

export const DEFAULT_POST_DRAFT: NorHedayahPostDraft = {
  layout: "ayah-card",
  format: "square",
  themeId: "hedayah-green",
  arabicText: "وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا",
  translationText:
    "And whoever fears Allah — He will make for him a way out.",
  reference: "At-Talaq 65:2",
  handle: NOR_QURAN_DEFAULT_HANDLE,
  showBrandMark: true,
  surahNumber: 65,
  ayahNumber: 2,
  caption: "",
  description: "",
  hashtags: "",
  altText: "",
  reelTrack: DEFAULT_REEL_TRACK,
};

export const POST_THEMES: {
  id: PostThemeId;
  label: string;
  swatch: string;
}[] = [
  { id: "hedayah-green", label: "Forest", swatch: "#315f4b" },
  { id: "night", label: "Night", swatch: "#283650" },
  { id: "paper", label: "Paper", swatch: "#eee4d2" },
  { id: "gold", label: "Gold", swatch: "#7d5e36" },
];

export const POST_LAYOUTS: { id: PostLayoutId; label: string }[] = [
  { id: "ayah-card", label: "Ayah + translation" },
  { id: "minimal", label: "Translation only" },
];

export const POST_WIDTH = 1080;
export const POST_FORMATS: {
  id: PostFormatId;
  label: string;
  aspect: PostAspect;
  height: number;
}[] = [
  { id: "post", label: "Feed post", aspect: "4:5", height: 1350 },
  { id: "square", label: "Square", aspect: "1:1", height: 1080 },
  { id: "story", label: "Story", aspect: "9:16", height: 1920 },
  { id: "reel", label: "Reel", aspect: "9:16", height: 1920 },
];

const STORAGE_KEY = "nor-hedayah-post-template-v2";

function readReelTrack(value: unknown): NorQuranMusicTrack | null {
  if (!value || typeof value !== "object") return null;
  const { id, title, artist, hasPreview } = value as Partial<NorQuranMusicTrack>;
  return typeof id === "string" && /^\d{1,30}$/.test(id) && typeof title === "string" &&
    typeof artist === "string" && typeof hasPreview === "boolean" ? { id, title, artist, hasPreview } : null;
}

export function loadPostDraft(): NorHedayahPostDraft {
  if (typeof window === "undefined") return DEFAULT_POST_DRAFT;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_POST_DRAFT;
    const { aspect, ...parsed } = JSON.parse(raw) as Partial<NorHedayahPostDraft> & {
      aspect?: PostAspect;
    };
    const layout =
      parsed.layout === "minimal" ? "minimal" : "ayah-card";
    const format = POST_FORMATS.find(({ id }) => id === parsed.format)?.id ??
      POST_FORMATS.find((preset) => preset.aspect === aspect && preset.id !== "reel")?.id ??
      DEFAULT_POST_DRAFT.format;
    return {
      ...DEFAULT_POST_DRAFT,
      ...parsed,
      layout,
      format,
      handle: typeof parsed.handle === "string" && parsed.handle.trim().toLowerCase() !== "@nor.hedayah"
        ? parsed.handle
        : DEFAULT_POST_DRAFT.handle,
      caption: typeof parsed.caption === "string" ? parsed.caption : "",
      description: typeof parsed.description === "string" ? parsed.description : "",
      hashtags: typeof parsed.hashtags === "string"
        ? parsed.hashtags.replace(/(^|[\s,，،])#?NorHedayah(?=$|[\s,，،])/gi, `$1${NOR_QURAN_BRAND_HASHTAG}`)
        : "",
      altText: typeof parsed.altText === "string" ? parsed.altText : "",
      reelTrack: readReelTrack(parsed.reelTrack) ?? DEFAULT_REEL_TRACK,
    };
  } catch {
    return DEFAULT_POST_DRAFT;
  }
}

export function savePostDraft(draft: NorHedayahPostDraft) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // The editor and export work even when browser storage is unavailable.
  }
}