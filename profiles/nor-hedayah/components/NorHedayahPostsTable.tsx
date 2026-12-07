"use client";

import { Trash2 } from "lucide-react";

import { formatWhen } from "@/lib/adminFormat";

import type { NorHedayahPost } from "../lib/norHedayahApi";

type Props = {
  posts: NorHedayahPost[];
  loading: boolean;
  onDelete: (id: string) => void;
  deleteBusyId: string | null;
};

export function NorHedayahPostsTable({
  posts,
  loading,
  onDelete,
  deleteBusyId,
}: Props) {
  if (loading) {
    return <p className="pv-admin-loading">Loading post ledger…</p>;
  }

  if (posts.length === 0) {
    return (
      <p className="nh-ledger-empty">
        No ayahs logged yet. Suggest one with AI or log after you export a
        card.
      </p>
    );
  }

  return (
    <div className="pv-admin-table-wrap nh-posts-table-wrap">
      <table className="pv-admin-table nh-posts-table">
        <thead>
          <tr>
            <th scope="col">Posted</th>
            <th scope="col">Reference</th>
            <th scope="col">Arabic</th>
            <th scope="col">Translation</th>
            <th scope="col">Platforms</th>
            <th scope="col">Status</th>
            <th scope="col" className="nh-posts-actions-col" aria-label="Actions" />
          </tr>
        </thead>
        <tbody>
          {posts.map((post) => (
            <tr key={post.id}>
              <td>{formatWhen(post.postedAt)}</td>
              <td>
                <strong>{post.referenceLabel}</strong>
                <br />
                <small>{post.referenceKey}</small>
              </td>
              <td className="nh-posts-arabic" dir="rtl">
                {truncate(post.arabicText, 72)}
              </td>
              <td>{truncate(post.translationText, 90)}</td>
              <td>
                <span className="pv-admin-platform-chips">
                  {post.platforms.map((p) => (
                    <span key={p}>{p}</span>
                  ))}
                </span>
              </td>
              <td>
                <span className={`nh-posts-status is-${post.status}`}>
                  {post.status}
                </span>
              </td>
              <td>
                <button
                  type="button"
                  className="pv-admin-btn-ghost nh-posts-delete"
                  disabled={deleteBusyId === post.id}
                  aria-label={`Remove ${post.referenceLabel}`}
                  onClick={() => onDelete(post.id)}
                >
                  <Trash2 size={14} aria-hidden />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function truncate(text: string, max: number) {
  const t = text.trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max)}…`;
}