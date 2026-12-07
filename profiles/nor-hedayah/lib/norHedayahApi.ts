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