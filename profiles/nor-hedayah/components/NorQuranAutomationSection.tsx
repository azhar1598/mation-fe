"use client";

import {
  CheckCircle2,
  LoaderCircle,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Send,
  X,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { useAdmin } from "@/components/admin/AdminProvider";

import {
  fetchNorQuranAutomation,
  runNorQuranAutomationNow,
  updateNorQuranAutomation,
  type NorQuranAutomationStatus,
} from "../lib/norHedayahApi";
import styles from "./NorQuranAutomationSection.module.css";

function formatDateTime(iso: string | null, enabled?: boolean): string {
  if (!iso) return enabled === false ? "Paused" : "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

const DAY_LABELS = [
  { id: 0, label: "Sun" },
  { id: 1, label: "Mon" },
  { id: 2, label: "Tue" },
  { id: 3, label: "Wed" },
  { id: 4, label: "Thu" },
  { id: 5, label: "Fri" },
  { id: 6, label: "Sat" },
];

const SCHEDULE_PRESETS = [
  { label: "1× / day", times: ["09:00"] },
  { label: "2× / day", times: ["08:00", "20:00"] },
  { label: "4× / day", times: ["07:00", "12:00", "17:00", "21:00"] },
  { label: "6× / day", times: ["06:00", "09:00", "12:00", "15:00", "18:00", "21:00"] },
];

export function NorQuranAutomationSection() {
  const { activeKey } = useAdmin();
  const [status, setStatus] = useState<NorQuranAutomationStatus | null>(null);
  const [times, setTimes] = useState<string[]>([]);
  const [days, setDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [runningNow, setRunningNow] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const load = useCallback(async () => {
    if (!activeKey) {
      setStatus(null);
      return;
    }
    setLoading(true);
    try {
      const data = await fetchNorQuranAutomation(activeKey);
      if (data) {
        setStatus(data);
        setTimes(data.config.times);
        setDays(data.config.days ?? [0, 1, 2, 3, 4, 5, 6]);
      }
    } finally {
      setLoading(false);
    }
  }, [activeKey]);

  useEffect(() => {
    void load();
  }, [load]);

  const toggleEnabled = async () => {
    if (!activeKey || !status || saving) return;
    setSaving(true);
    setFeedback(null);
    const res = await updateNorQuranAutomation(activeKey, {
      enabled: !status.config.enabled,
    });
    setSaving(false);
    if ("message" in res) {
      setFeedback({ kind: "err", text: res.message });
      return;
    }
    setStatus(res);
    setFeedback({
      kind: "ok",
      text: res.config.enabled ? "Automation resumed." : "Automation paused.",
    });
  };

  const saveSchedule = async () => {
    if (!activeKey || saving) return;
    setSaving(true);
    setFeedback(null);
    const res = await updateNorQuranAutomation(activeKey, { times, days });
    setSaving(false);
    if ("message" in res) {
      setFeedback({ kind: "err", text: res.message });
      return;
    }
    setStatus(res);
    setTimes(res.config.times);
    setDays(res.config.days);
    setFeedback({
      kind: "ok",
      text: `Saved schedule: ${res.config.times.length} posts/day across ${res.config.days.length} days/week.`,
    });
  };

  const triggerNow = async () => {
    if (!activeKey || runningNow) return;
    setRunningNow(true);
    setFeedback({
      kind: "ok",
      text: "Picking a unique ayah, rendering the Reel with music, and publishing to Instagram… (~45–90s)",
    });
    try {
      const res = await runNorQuranAutomationNow(activeKey);
      if (res.status) setStatus(res.status);
      if (res.record?.status === "published") {
        setFeedback({ kind: "ok", text: res.record.message });
      } else {
        setFeedback({
          kind: "err",
          text: res.record?.message ?? res.message ?? "Automated publish failed.",
        });
      }
    } catch {
      setFeedback({ kind: "err", text: "Could not reach the backend." });
    } finally {
      setRunningNow(false);
    }
  };

  const scheduleDirty =
    status != null &&
    (JSON.stringify(times) !== JSON.stringify(status.config.times) ||
      JSON.stringify(days) !== JSON.stringify(status.config.days ?? [0, 1, 2, 3, 4, 5, 6]));

  const toggleDay = (dayId: number) => {
    setDays((prev) => {
      if (prev.includes(dayId)) {
        return prev.length > 1 ? prev.filter((d) => d !== dayId) : prev;
      }
      return [...prev, dayId].sort((a, b) => a - b);
    });
  };

  return (
    <div className={styles.section}>
      <section className={styles.card}>
        <header className={styles.header}>
          <div className={styles.titleGroup}>
            <div className={styles.titleRow}>
              <h2>Auto-publish Reels</h2>
              {status ? (
                <span className={`${styles.pill} ${status.config.enabled ? styles.pillOn : styles.pillOff}`}>
                  {status.config.enabled ? "Active" : "Paused"}
                </span>
              ) : null}
            </div>
            <p className={styles.subtitle}>
              Automatically picks an unposted ayah, renders a 1080×1920 Reel with music, publishes to Instagram, and logs it.
            </p>
          </div>

          {activeKey && status ? (
            <div className={styles.actions}>
              <button
                type="button"
                className={styles.button}
                disabled={saving}
                onClick={() => void toggleEnabled()}
              >
                {status.config.enabled ? <Pause size={14} aria-hidden /> : <Play size={14} aria-hidden />}
                {status.config.enabled ? "Pause" : "Resume"}
              </button>
              <button
                type="button"
                className={styles.primaryButton}
                disabled={runningNow || status.running}
                onClick={() => void triggerNow()}
              >
                {runningNow || status.running ? (
                  <LoaderCircle size={14} className={styles.spin} aria-hidden />
                ) : (
                  <Send size={14} aria-hidden />
                )}
                {runningNow || status.running ? "Publishing Reel…" : "Post Reel now"}
              </button>
            </div>
          ) : null}
        </header>

        <div className={styles.body}>
          {!activeKey ? (
            <p className={styles.empty}>Unlock admin in the sidebar to manage automation.</p>
          ) : !status ? (
            <p className={styles.empty}>{loading ? "Loading automation status…" : "Could not load automation status."}</p>
          ) : (
            <>
              {feedback ? (
                <p
                  className={feedback.kind === "ok" ? styles.noticeOk : styles.noticeErr}
                  role={feedback.kind === "err" ? "alert" : "status"}
                >
                  {feedback.text}
                </p>
              ) : null}

              <div className={styles.metaGrid}>
                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}>Next run</span>
                  <span className={styles.metaValue}>
                    {formatDateTime(status.nextRunAt, status.config.enabled)}
                  </span>
                </div>
                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}>Format</span>
                  <span className={styles.metaValue}>Instagram Reel · 1080×1920</span>
                </div>
                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}>Audio</span>
                  <span className={styles.metaValue}>{status.config.audioLabel}</span>
                </div>
                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}>Timezone</span>
                  <span className={styles.metaValue}>{status.timezone}</span>
                </div>
              </div>

              <div className={styles.scheduleBlock}>
                <div className={styles.scheduleHead}>
                  <h3>Active days</h3>
                </div>
                <div className={styles.daysRow}>
                  {DAY_LABELS.map((d) => {
                    const active = days.includes(d.id);
                    return (
                      <button
                        key={d.id}
                        type="button"
                        className={active ? styles.dayBtnOn : styles.dayBtn}
                        aria-pressed={active}
                        onClick={() => toggleDay(d.id)}
                      >
                        {d.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className={styles.scheduleBlock}>
                <div className={styles.scheduleHead}>
                  <h3>Daily posting times · IST ({times.length} posts/day)</h3>
                  <div className={styles.actions}>
                    <button
                      type="button"
                      className={styles.button}
                      onClick={() => setTimes((prev) => [...prev, "15:00"])}
                    >
                      <Plus size={14} aria-hidden /> Add time
                    </button>
                    {scheduleDirty ? (
                      <button
                        type="button"
                        className={styles.primaryButton}
                        disabled={saving}
                        onClick={() => void saveSchedule()}
                      >
                        Save schedule
                      </button>
                    ) : null}
                  </div>
                </div>
                <div className={styles.presets}>
                  {SCHEDULE_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      className={styles.presetBtn}
                      onClick={() => setTimes(preset.times)}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                <div className={styles.slots}>
                  {times.map((t, index) => (
                    <div key={`${t}-${index}`} className={styles.slot}>
                      <input
                        type="time"
                        className={styles.timeInput}
                        value={t}
                        onChange={(e) => {
                          const next = [...times];
                          next[index] = e.target.value;
                          setTimes(next);
                        }}
                        aria-label={`Posting time ${index + 1}`}
                      />
                      {times.length > 1 ? (
                        <button
                          type="button"
                          className={styles.removeSlot}
                          aria-label="Remove time"
                          onClick={() => setTimes((prev) => prev.filter((_, i) => i !== index))}
                        >
                          <X size={14} aria-hidden />
                        </button>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      {activeKey && status ? (
        <section className={styles.card}>
          <header className={styles.header}>
            <div className={styles.titleGroup}>
              <div className={styles.titleRow}>
                <h2>Recent automation runs</h2>
              </div>
            </div>
            <button type="button" className={styles.button} onClick={() => void load()}>
              <RefreshCw size={14} aria-hidden /> Refresh
            </button>
          </header>
          <div className={styles.body}>
            {status.history.length === 0 ? (
              <p className={styles.empty}>No automated runs yet. Click “Post Reel now” to run one immediately.</p>
            ) : (
              <div className={styles.historyList}>
                {status.history.map((item) => (
                  <div key={item.id} className={styles.historyRow}>
                    <div className={styles.historyMain}>
                      {item.status === "published" ? (
                        <CheckCircle2 size={16} color="#1c5a3e" aria-hidden />
                      ) : (
                        <XCircle size={16} color="#983d30" aria-hidden />
                      )}
                      <span>{item.message}</span>
                    </div>
                    <span className={styles.historyTime}>
                      {item.trigger} · {formatDateTime(item.finishedAt)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      ) : null}
    </div>
  );
}
