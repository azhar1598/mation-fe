import { hubApiUrl } from "@hub/env";

import type { GeneratedPostCopy, VerseSource } from "./postCopy";

export type NorHedayahPost = {
  id: string;
  surahNumber: number;
  ayahNumber: number;
  referenceLabel: string;
  referenceKey: string;
  arabicText: string;
  translationText: string;
  reflectionLine: string;
  postedAt: string;
  platforms: string[];
  status: "draft" | "posted" | "scheduled";
  notes: string;
  createdAt: string;
};

export type SuggestedAyah = {
  surahNumber: number;
  ayahNumber: number;
  surahName: string;
  reference: string;
  arabicText: string;
  translationText: string;
  reflectionLine?: string;
};

function headers(adminKey: string): HeadersInit {
  return {
    "Content-Type": "application/json",
    "x-podverdict-admin-key": adminKey.trim(),
  };
}

export async function fetchNorHedayahPosts(
  adminKey: string,
): Promise<{ posts: NorHedayahPost[]; usedCount: number } | null> {
  const res = await fetch(
    `${hubApiUrl()}/api/admin/nor-hedayah/posts?limit=120`,
    { headers: headers(adminKey) },
  );
  if (!res.ok) return null;
  return (await res.json()) as { posts: NorHedayahPost[]; usedCount: number };
}

export async function suggestNorHedayahAyah(
  adminKey: string,
  topicHint?: string,
): Promise<
  | { ayah: SuggestedAyah; referenceKey: string; usedCount: number }
  | { message: string }
> {
  const res = await fetch(`${hubApiUrl()}/api/admin/nor-hedayah/suggest-ayah`, {
    method: "POST",
    headers: headers(adminKey),
    body: JSON.stringify({ topicHint: topicHint?.trim() || undefined }),
  });
  const data = (await res.json()) as {
    ayah?: SuggestedAyah;
    referenceKey?: string;
    usedCount?: number;
    message?: string;
  };
  if (!res.ok || !data.ayah) {
    return { message: data.message ?? "Could not suggest an ayah." };
  }
  return {
    ayah: data.ayah,
    referenceKey: data.referenceKey ?? "",
    usedCount: data.usedCount ?? 0,
  };
}

export async function generateNorHedayahPostCopy(
  adminKey: string,
  source: VerseSource,
): Promise<GeneratedPostCopy | null> {
  const res = await fetch(`${hubApiUrl()}/api/admin/nor-hedayah/generate-copy`, {
    method: "POST",
    headers: headers(adminKey),
    body: JSON.stringify(source),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) return null;
  const result = (await res.json()) as { copy?: GeneratedPostCopy };
  return result.copy ?? null;
}

export class NorQuranPublishError extends Error {
  constructor(message: string, public readonly canStartOver = false) {
    super(message);
  }
}

const instagramApiPath = "/api/admin/nor-hedayah/instagram";

async function instagramRequest<T>(adminKey: string, step: string, body?: unknown): Promise<T> {
  const res = await fetch(`${hubApiUrl()}${instagramApiPath}/${step}`, {
    method: body === undefined ? "GET" : "POST",
    headers: headers(adminKey),
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(90_000),
  });
  const data = await res.json() as T & { message?: string; canStartOver?: boolean };
  if (!res.ok) throw new NorQuranPublishError(data.message || "Instagram publishing failed.", data.canStartOver);
  return data;
}

export type NorQuranAudioType = "music" | "original_sound";
export type NorQuranMusicTrack = { id: string; title: string; artist: string; hasPreview: boolean };

export async function searchNorQuranInstagramMusic(adminKey: string, query: string, type: NorQuranAudioType, after?: string) {
  const params = new URLSearchParams({ q: query, type });
  if (after) params.set("after", after);
  return instagramRequest<{ tracks: NorQuranMusicTrack[]; nextCursor: string | null }>(adminKey, `music?${params}`);
}

export async function fetchNorQuranMusicPreview(adminKey: string, id: string, signal: AbortSignal) {
  const res = await fetch(`${hubApiUrl()}${instagramApiPath}/music/${encodeURIComponent(id)}/preview`, {
    headers: headers(adminKey),
    signal: AbortSignal.any([signal, AbortSignal.timeout(45_000)]),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => null) as { message?: string } | null;
    throw new NorQuranPublishError(data?.message || "Could not load this audio preview.");
  }
  return res.blob();
}

export async function prepareNorQuranInstagramMedia(
  adminKey: string,
  input: { format: "square" | "post" | "story" | "reel"; image: string; caption: string; altText: string; audioId?: string },
) {
  return instagramRequest<{ ticket: string }>(adminKey, "prepare", input);
}

export async function publishNorQuranInstagramMedia(adminKey: string, ticket: string) {
  return instagramRequest<
    | { processing: true; retryAfterSeconds: number }
    | { processing?: false; alreadyPublished: boolean; mediaId?: string; warning?: string }
  >(adminKey, "publish", { ticket });
}

export async function logNorHedayahPost(
  adminKey: string,
  body: {
    surahNumber: number;
    ayahNumber: number;
    referenceLabel: string;
    arabicText: string;
    translationText: string;
    reflectionLine?: string;
    postedAt?: string;
    platforms?: string[];
    status?: "draft" | "posted" | "scheduled";
    notes?: string;
  },
): Promise<{ post: NorHedayahPost } | { message: string }> {
  const res = await fetch(`${hubApiUrl()}/api/admin/nor-hedayah/posts`, {
    method: "POST",
    headers: headers(adminKey),
    body: JSON.stringify(body),
  });
  const data = (await res.json()) as { post?: NorHedayahPost; message?: string };
  if (!res.ok || !data.post) {
    return { message: data.message ?? "Could not log post." };
  }
  return { post: data.post };
}

export async function deleteNorHedayahPost(
  adminKey: string,
  id: string,
): Promise<boolean> {
  const res = await fetch(`${hubApiUrl()}/api/admin/nor-hedayah/posts/${id}`, {
    method: "DELETE",
    headers: headers(adminKey),
  });
  return res.ok;
}

export type NorQuranAutoRunRecord = {
  id: string;
  startedAt: string;
  finishedAt: string;
  trigger: "scheduled" | "manual";
  slotKey?: string;
  status: "published" | "failed";
  reference?: string;
  mediaId?: string;
  message: string;
};

export type NorQuranAutomationStatus = {
  config: {
    enabled: boolean;
    times: string[];
    days: number[];
    format: "reel";
    audioId: string;
    audioLabel: string;
  };
  running: boolean;
  timezone: string;
  nextRunAt: string | null;
  history: NorQuranAutoRunRecord[];
};

export async function fetchNorQuranAutomation(
  adminKey: string,
): Promise<NorQuranAutomationStatus | null> {
  const res = await fetch(`${hubApiUrl()}/api/admin/nor-hedayah/automation`, {
    headers: headers(adminKey),
    cache: "no-store",
  });
  if (!res.ok) return null;
  return (await res.json()) as NorQuranAutomationStatus;
}

export async function updateNorQuranAutomation(
  adminKey: string,
  patch: { enabled?: boolean; times?: string[]; days?: number[] },
): Promise<NorQuranAutomationStatus | { message: string }> {
  const res = await fetch(`${hubApiUrl()}/api/admin/nor-hedayah/automation`, {
    method: "PUT",
    headers: headers(adminKey),
    body: JSON.stringify(patch),
  });
  const data = (await res.json()) as NorQuranAutomationStatus & { message?: string };
  if (!res.ok) return { message: data.message ?? "Could not update schedule." };
  return data;
}

export async function runNorQuranAutomationNow(
  adminKey: string,
): Promise<{ record?: NorQuranAutoRunRecord; status?: NorQuranAutomationStatus; message?: string }> {
  const res = await fetch(`${hubApiUrl()}/api/admin/nor-hedayah/automation/run`, {
    method: "POST",
    headers: headers(adminKey),
  });
  return (await res.json()) as {
    record?: NorQuranAutoRunRecord;
    status?: NorQuranAutomationStatus;
    message?: string;
  };
}