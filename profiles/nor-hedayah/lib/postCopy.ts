import { NOR_QURAN_BRAND_HASHTAG } from "../brand";
import { parseReferenceNumbers, type NorHedayahPostDraft } from "./postTemplate";

export const STARTER_HASHTAGS = ["#Quran", "#Ayah", NOR_QURAN_BRAND_HASHTAG];

export type VerseSource = Pick<NorHedayahPostDraft, "arabicText" | "translationText" | "reference">;
export type GeneratedPostCopy = {
  caption: string;
  description: string;
  hashtags: string[];
};

const HASHTAG_BODY = new RegExp("^[\\p{L}\\p{M}\\p{N}_]+$", "u");

const VERSE_TOPICS = [
  [/\b(?:patience|patient|steadfast|persevere)\b/i, "#Patience"],
  [/\b(?:fears? Allah|mindful of Allah|taqwa|piety)\b/i, "#Taqwa"],
  [/\b(?:mercy|merciful|compassion)\b/i, "#Mercy"],
  [/\b(?:forgive|forgiven|forgiveness|repent|repentance)\b/i, "#Forgiveness"],
  [/\b(?:thankful|grateful|gratitude|give thanks)\b/i, "#Gratitude"],
  [/\b(?:trusts? in Allah|rely on Allah|relies on Allah)\b/i, "#Tawakkul"],
  [/\b(?:prayer|pray|salah)\b/i, "#Prayer"],
] as const;

export function parsePostHashtags(input: string) {
  const tags: string[] = [];
  const seen = new Set<string>();
  let invalidCount = 0;

  for (const token of input.split(/[\s,，،]+/)) {
    if (!token) continue;
    const body = token.replace(/^#+/, "");
    if (!HASHTAG_BODY.test(body)) {
      invalidCount++;
      continue;
    }

    const key = body.normalize("NFC").toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    tags.push(`#${body}`);
  }

  return { tags, invalidCount };
}

export function formatPostCaption(caption: string, tags: readonly string[]) {
  return [caption.trim(), tags.join(" ")].filter(Boolean).join("\n\n");
}

export function appendPostHashtags(current: string, suggestions: readonly string[]) {
  const key = (tag: string) => tag.normalize("NFC").toLowerCase();
  const seen = new Set(parsePostHashtags(current).tags.map(key));
  const additions = parsePostHashtags(suggestions.join(" ")).tags
    .filter((tag) => !seen.has(key(tag)));
  return [current.trim(), ...additions].filter(Boolean).join(" ");
}

export function seedDraftPostCopy(draft: VerseSource & Pick<NorHedayahPostDraft, "layout">) {
  const copy = buildVersePostCopy(draft);
  if (!copy) {
    return {
      caption: "",
      description: "",
      hashtags: "",
      altText: "",
    };
  }
  return {
    caption: copy.caption,
    description: copy.description,
    hashtags: appendPostHashtags("", copy.hashtags),
    altText: buildCardAltText(draft),
  };
}

export function buildVersePostCopy(source: VerseSource): GeneratedPostCopy | null {
  const arabic = source.arabicText.trim();
  const translation = source.translationText.trim();
  const reference = source.reference.trim();
  const verse = translation || arabic;
  if (!verse) return null;

  const excerpt = Array.from(verse);
  const cutoff = excerpt.slice(0, 200).join("");
  const space = cutoff.lastIndexOf(" ");
  const shortVerse = excerpt.length > 200
    ? `${space > 100 ? cutoff.slice(0, space) : cutoff}…`
    : verse;
  const numbers = parseReferenceNumbers(reference);
  const topics = VERSE_TOPICS.filter(([pattern]) => pattern.test(translation)).map(([, tag]) => tag);

  return {
    caption: [shortVerse, reference ? `— ${reference}` : ""].filter(Boolean).join("\n"),
    description: [reference ? `Quran · ${reference}` : "From the Quran", arabic, translation]
      .filter(Boolean).join("\n\n"),
    hashtags: [
      ...topics.slice(0, 2),
      ...(numbers ? [`#Quran${numbers.surahNumber}_${numbers.ayahNumber}`] : []),
      ...STARTER_HASHTAGS,
    ],
  };
}

export function buildVerseCaption(draft: NorHedayahPostDraft) {
  return [
    draft.layout === "ayah-card" ? draft.arabicText.trim() : "",
    draft.translationText.trim(),
    draft.reference.trim(),
  ].filter(Boolean).join("\n\n");
}

export function buildCardAltText(draft: VerseSource & Pick<NorHedayahPostDraft, "layout">) {
  const arabic = draft.layout === "ayah-card" ? draft.arabicText.trim() : "";
  const translation = draft.translationText.trim();
  const reference = draft.reference.trim();
  if (!arabic && !translation && !reference) return "";

  return [
    reference ? `Quran verse card — ${reference}.` : "Quran verse card.",
    arabic ? `Arabic: ${arabic}` : "",
    translation ? `English translation: ${translation}` : "",
  ].filter(Boolean).join(" ");
}
