"use client";

import { BookOpen, Lock, RefreshCw, Search, Sparkles } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import { useAdmin } from "@/components/admin/AdminProvider";

import {
  deleteNorHedayahPost,
  fetchNorHedayahPosts,
  type NorHedayahPost,
} from "../lib/norHedayahApi";
import { NOR_HEDAYAH_ROUTES } from "../lib/norHedayahRoutes";
import { NorHedayahPostsTable } from "./NorHedayahPostsTable";
import styles from "./NorQuranSocialSection.module.css";

export function NorQuranSocialSection() {
  const { activeKey } = useAdmin();
  const [posts, setPosts] = useState<NorHedayahPost[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [deleteBusyId, setDeleteBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!activeKey) {
      setPosts([]);
      setError("");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const data = await fetchNorHedayahPosts(activeKey);
      if (!data) {
        setError("Could not load published posts. Check the backend and admin key.");
        return;
      }
      setPosts(data.posts);
    } catch {
      setError("Could not reach the backend.");
    } finally {
      setLoading(false);
    }
  }, [activeKey]);

  useEffect(() => {
    void load();
  }, [load]);

  const remove = async (id: string) => {
    if (!activeKey || deleteBusyId) return;
    setDeleteBusyId(id);
    setError("");
    try {
      const ok = await deleteNorHedayahPost(activeKey, id);
      if (!ok) {
        setError("Could not remove the post.");
        return;
      }
      setPosts((prev) => prev.filter((item) => item.id !== id));
    } catch {
      setError("Could not reach the backend.");
    } finally {
      setDeleteBusyId(null);
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter((post) =>
      `${post.referenceLabel} ${post.referenceKey} ${post.arabicText} ${post.translationText} ${post.notes} ${post.platforms.join(" ")}`
        .toLowerCase()
        .includes(q),
    );
  }, [posts, query]);

  return (
    <div className={styles.section}>
      <section className={styles.card}>
        <header className={styles.header}>
          <div className={styles.titleGroup}>
            <div className={styles.titleRow}>
              <h2>Published posts</h2>
              <span className={styles.countBadge}>
                {filtered.length} {filtered.length === 1 ? "post" : "posts"}
              </span>
            </div>
            <p className={styles.subtitle}>
              History of ayahs published or logged for <strong>@nor.quran.313</strong>.
            </p>
          </div>

          {activeKey ? (
            <div className={styles.controls}>
              <div className={styles.searchWrap}>
                <Search size={15} className={styles.searchIcon} aria-hidden />
                <input
                  type="search"
                  className={styles.searchInput}
                  placeholder="Search surah, ayah, or text…"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  aria-label="Filter published posts"
                />
              </div>
              <button
                type="button"
                className={styles.button}
                disabled={loading}
                onClick={() => void load()}
              >
                <RefreshCw size={14} aria-hidden /> Refresh
              </button>
            </div>
          ) : null}
        </header>

        <div className={styles.body}>
          {!activeKey ? (
            <div className={styles.empty}>
              <span className={styles.emptyIcon}><Lock size={19} aria-hidden /></span>
              <h3>Admin access required</h3>
              <p>Unlock admin in the sidebar to view and manage published posts.</p>
            </div>
          ) : error ? (
            <p className={styles.error} role="alert">{error}</p>
          ) : !loading && filtered.length === 0 ? (
            <div className={styles.empty}>
              <span className={styles.emptyIcon}><BookOpen size={19} aria-hidden /></span>
              <h3>{query.trim() ? "No matching posts" : "No posts published yet"}</h3>
              <p>
                {query.trim()
                  ? `Nothing matched “${query.trim()}”. Try another surah, verse number, or keyword.`
                  : "Publish a card or Reel from Post Studio and it will automatically appear here."}
              </p>
              {!query.trim() ? (
                <Link href={NOR_HEDAYAH_ROUTES.studio} className={styles.primaryLink}>
                  <Sparkles size={15} aria-hidden /> Open Post studio
                </Link>
              ) : null}
            </div>
          ) : (
            <NorHedayahPostsTable
              posts={filtered}
              loading={loading}
              onDelete={(id) => void remove(id)}
              deleteBusyId={deleteBusyId}
            />
          )}
        </div>
      </section>
    </div>
  );
}
