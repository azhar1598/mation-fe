import { NOR_QURAN_BRAND_HASHTAG, NOR_QURAN_DEFAULT_HANDLE } from "../brand";
import type { NorQuranMusicTrack } from "./norHedayahApi";

export type PostAspect = "1:1" | "4:5" | "9:16";
export type PostFormatId = "square" | "post" | "story" | "reel";

export type PostThemeId =
  | "hedayah-green"
  | "night"
  | "paper"
  | "gold"
  | "rose"
  | "obsidian"
  | "olive";

export type PostTemplateStyleId = "classic" | "arch" | "minimal" | "editorial";

export type PostPhotoFilterId =
  | "none"
  | "clarendon"
  | "gingham"
  | "moon"
  | "lark"
  | "reyes"
  | "juno"
  | "aden"
  | "valencia"
  | "lofi"
  | "inkwell"
  | "blur";

export const POST_PHOTO_FILTERS: {
  id: PostPhotoFilterId;
  label: string;
  cssFilter: string;
}[] = [
  { id: "none", label: "Normal", cssFilter: "none" },
  { id: "clarendon", label: "Clarendon", cssFilter: "contrast(1.2) saturate(1.35)" },
  { id: "gingham", label: "Gingham", cssFilter: "brightness(1.05) hue-rotate(-10deg) sepia(0.08)" },
  { id: "moon", label: "Moon", cssFilter: "grayscale(1) contrast(1.1) brightness(1.1)" },
  { id: "lark", label: "Lark", cssFilter: "contrast(0.9) brightness(1.12) saturate(1.15)" },
  { id: "reyes", label: "Reyes", cssFilter: "sepia(0.22) brightness(1.1) contrast(0.85) saturate(0.75)" },
  { id: "juno", label: "Juno", cssFilter: "contrast(1.15) saturate(1.4) sepia(0.1)" },
  { id: "aden", label: "Aden", cssFilter: "hue-rotate(-20deg) contrast(0.9) saturate(0.85) brightness(1.15)" },
  { id: "valencia", label: "Valencia", cssFilter: "contrast(1.08) brightness(1.08) sepia(0.18)" },
  { id: "lofi", label: "Lo-Fi", cssFilter: "saturate(1.35) contrast(1.3)" },
  { id: "inkwell", label: "Inkwell", cssFilter: "sepia(0.2) contrast(1.15) brightness(1.05) grayscale(1)" },
  { id: "blur", label: "Soft blur", cssFilter: "blur(5px) brightness(0.95)" },
];

export type PostStickerStyle = "glass" | "gold" | "light" | "location";

export type PostSticker = {
  id: string;
  label: string;
  style: PostStickerStyle;
};

export type PostStickerPosition = "top" | "bottom";

export const PRESET_STICKERS: PostSticker[] = [
  { id: "daily-ayah", label: "✦ Daily Ayah", style: "glass" },
  { id: "jummah", label: "Jummah Mubarak", style: "gold" },
  { id: "night-reminder", label: "☾ Night Reminder", style: "glass" },
  { id: "save-reflect", label: "Save & Reflect", style: "light" },
  { id: "share-khayr", label: "Share the Khayr", style: "light" },
  { id: "sound-on", label: "♫ Sound On", style: "glass" },
  { id: "al-quran", label: "📍 Al-Quran", style: "location" },
  { id: "ameen", label: "Ameen ✦", style: "gold" },
];

export type PostLayoutId = "ayah-card" | "minimal";

export type NorHedayahPostDraft = {
  layout: PostLayoutId;
  format: PostFormatId;
  themeId: PostThemeId;
  templateStyle: PostTemplateStyleId;
  backgroundImageUrl: string;
  backgroundDim: number;
  backgroundFilter: PostPhotoFilterId;
  stickers: PostSticker[];
  stickerPosition: PostStickerPosition;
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
  templateStyle: "classic",
  backgroundImageUrl: "",
  backgroundDim: 0.48,
  backgroundFilter: "none",
  stickers: [],
  stickerPosition: "top",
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
  { id: "rose", label: "Rose", swatch: "#efe0d8" },
  { id: "obsidian", label: "Obsidian", swatch: "#181a1c" },
  { id: "olive", label: "Olive", swatch: "#dce2d5" },
];

export type PostTemplateCategory = "all" | "classic" | "minimal" | "dark" | "editorial";

export type PostTemplatePreset = {
  id: string;
  name: string;
  category: Exclude<PostTemplateCategory, "all">;
  themeId: PostThemeId;
  templateStyle: PostTemplateStyleId;
  layout: PostLayoutId;
  previewBg: string;
  previewInk: string;
  previewAccent: string;
};

export const POST_TEMPLATES: PostTemplatePreset[] = [
  {
    id: "parchment-classic",
    name: "Parchment Classic",
    category: "classic",
    themeId: "paper",
    templateStyle: "classic",
    layout: "ayah-card",
    previewBg: "linear-gradient(160deg, #fffdf7, #ebd9bc)",
    previewInk: "#29362a",
    previewAccent: "#8a6d3b",
  },
  {
    id: "emerald-arch",
    name: "Emerald Sanctuary",
    category: "classic",
    themeId: "hedayah-green",
    templateStyle: "arch",
    layout: "ayah-card",
    previewBg: "linear-gradient(160deg, #396d57, #163026)",
    previewInk: "#f7f3e8",
    previewAccent: "#d4b475",
  },
  {
    id: "midnight-fajr",
    name: "Midnight Fajr",
    category: "dark",
    themeId: "night",
    templateStyle: "minimal",
    layout: "ayah-card",
    previewBg: "linear-gradient(160deg, #384e73, #131c30)",
    previewInk: "#f5f7fb",
    previewAccent: "#c8b382",
  },
  {
    id: "royal-gold",
    name: "Royal Gold",
    category: "classic",
    themeId: "gold",
    templateStyle: "classic",
    layout: "ayah-card",
    previewBg: "linear-gradient(160deg, #8b663f, #362316)",
    previewInk: "#faf3e3",
    previewAccent: "#e4c383",
  },
  {
    id: "rose-editorial",
    name: "Rose Sand",
    category: "editorial",
    themeId: "rose",
    templateStyle: "editorial",
    layout: "ayah-card",
    previewBg: "linear-gradient(160deg, #fbf3ee, #ead7cc)",
    previewInk: "#362825",
    previewAccent: "#8d6356",
  },
  {
    id: "obsidian-minimal",
    name: "Obsidian Minimal",
    category: "dark",
    themeId: "obsidian",
    templateStyle: "minimal",
    layout: "ayah-card",
    previewBg: "linear-gradient(160deg, #25272b, #0e1012)",
    previewInk: "#f5f2ea",
    previewAccent: "#c9ae76",
  },
  {
    id: "olive-arch",
    name: "Olive Botanical",
    category: "minimal",
    themeId: "olive",
    templateStyle: "arch",
    layout: "ayah-card",
    previewBg: "linear-gradient(160deg, #eef2e8, #d2dbc9)",
    previewInk: "#213125",
    previewAccent: "#5f7459",
  },
  {
    id: "editorial-quote",
    name: "Editorial Quote",
    category: "editorial",
    themeId: "paper",
    templateStyle: "editorial",
    layout: "minimal",
    previewBg: "linear-gradient(160deg, #fffdf9, #efe5d4)",
    previewInk: "#1f2b23",
    previewAccent: "#7a613a",
  },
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
      templateStyle:
        parsed.templateStyle === "arch" ||
        parsed.templateStyle === "minimal" ||
        parsed.templateStyle === "editorial"
          ? parsed.templateStyle
          : "classic",
      backgroundImageUrl:
        typeof parsed.backgroundImageUrl === "string" ? parsed.backgroundImageUrl : "",
      backgroundDim:
        typeof parsed.backgroundDim === "number" &&
        parsed.backgroundDim >= 0.15 &&
        parsed.backgroundDim <= 0.85
          ? parsed.backgroundDim
          : DEFAULT_POST_DRAFT.backgroundDim,
      backgroundFilter: POST_PHOTO_FILTERS.some((f) => f.id === parsed.backgroundFilter)
        ? (parsed.backgroundFilter as PostPhotoFilterId)
        : "none",
      stickers: Array.isArray(parsed.stickers)
        ? parsed.stickers.filter(
            (s): s is PostSticker =>
              Boolean(s) &&
              typeof s.id === "string" &&
              typeof s.label === "string" &&
              typeof s.style === "string",
          ).slice(0, 3)
        : [],
      stickerPosition: parsed.stickerPosition === "bottom" ? "bottom" : "top",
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