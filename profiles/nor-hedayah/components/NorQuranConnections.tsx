"use client";

import { useEffect, useState } from "react";

import { useAdmin } from "@/components/admin/AdminProvider";
import { hubApiUrl } from "@hub/env";

import { NOR_QURAN_BRAND_NAME, NOR_QURAN_DEFAULT_HANDLE } from "../brand";

type ConnectionStatus = {
  configured: boolean;
  instagramUsername: string;
  connection:
    | { method: "oauth"; pageName: string; igUsername: string }
    | { method: "access-token"; pageName: null; igUsername: string; source?: "instagram-login" | "facebook-business" }
    | null;
};

const META_API = "/api/admin/nor-hedayah/meta";

async function metaRequest<T>(key: string, route: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${hubApiUrl()}${META_API}/${route}`, {
    ...options,
    headers: { "x-podverdict-admin-key": key },
  });
  const payload = await response.json() as T & { message?: string };
  if (!response.ok) throw new Error(payload.message || "Could not reach the Meta connection.");
  return payload;
}

function callbackMessage(result?: string) {
  switch (result) {
    case "connected": return "Instagram connected.";
    case "restart": return "This login session expired or could not be verified. Start again here.";
    case "cancelled": return "Meta login was not completed.";
    case "account-not-found": return "Meta did not return the expected Instagram account. Grant access to its linked Facebook Page and try again.";
    case "failed": return "Could not connect Instagram. Check the Meta app configuration and try again.";
    default: return "";
  }
}

export function NorQuranConnections({ result }: { result?: string }) {
  const { activeKey } = useAdmin();
  const [snapshot, setSnapshot] = useState<{ key: string; status: ConnectionStatus } | null>(null);
  const [loadError, setLoadError] = useState<{ key: string; message: string } | null>(null);
  const [notice, setNotice] = useState<string>(() => callbackMessage(result));
  const [pending, setPending] = useState(false);
  const [reload, setReload] = useState(0);

  const status = snapshot?.key === activeKey ? snapshot.status : null;
  const error = loadError?.key === activeKey ? loadError.message : null;
  const connection = status?.connection;

  useEffect(() => {
    if (!activeKey) return;
    const request = new AbortController();
    void metaRequest<ConnectionStatus>(activeKey, "connection", { signal: request.signal })
      .then((response) => {
        if (request.signal.aborted) return;
        setSnapshot({ key: activeKey, status: response });
        setLoadError(null);
      })
      .catch((failure: unknown) => {
        if (!request.signal.aborted) setLoadError({
          key: activeKey,
          message: failure instanceof Error ? failure.message : "Could not load the Meta connection.",
        });
      });
    return () => request.abort();
  }, [activeKey, reload]);

  async function connect() {
    if (!activeKey || pending) return;
    setPending(true);
    setNotice("");
    try {
      const { url } = await metaRequest<{ url: string }>(activeKey, "connect-url", { method: "POST" });
      window.location.assign(url);
    } catch (failure) {
      setNotice(failure instanceof Error ? failure.message : "Could not start Meta login.");
      setPending(false);
    }
  }

  async function disconnect() {
    if (!activeKey || pending) return;
    setPending(true);
    setNotice("");
    try {
      await metaRequest(activeKey, "connection", { method: "DELETE" });
      setSnapshot((previous) => previous?.key === activeKey
        ? { key: activeKey, status: { ...previous.status, connection: null } }
        : previous);
      setNotice("Instagram disconnected from this workspace.");
    } catch (failure) {
      setNotice(failure instanceof Error ? failure.message : "Could not disconnect Instagram.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="pv-admin-connect-grid pv-admin-panel" aria-label={`${NOR_QURAN_BRAND_NAME} connections`}>
      <article>
        <h2>Instagram</h2>
        <p>
          {connection
            ? `Connected as @${connection.igUsername}${connection.pageName ? ` via ${connection.pageName}` : ""}.`
            : `Connect ${status ? `@${status.instagramUsername}` : NOR_QURAN_DEFAULT_HANDLE} through its linked Facebook Page.`}
        </p>
        {!activeKey ? <p>Unlock admin in the sidebar to manage this connection.</p>
          : error ? (
            <>
              <p role="alert">{error}</p>
              <button type="button" onClick={() => {
                setLoadError(null);
                setReload((count) => count + 1);
              }}>Retry</button>
            </>
          ) : !status ? <p role="status">Checking connection…</p>
            : connection?.method === "access-token" ? (
              <p>
                Using a {connection.source === "facebook-business" ? "Facebook Business" : "Meta"} token from the backend.
                Replace or remove it there to change this connection.
              </p>
            ) : (
            <>
              {!status.configured ? <p>Meta OAuth is not configured on the backend yet.</p> : (
                <button type="button" onClick={() => void connect()} disabled={pending}>
                  {connection ? "Reconnect Instagram" : "Connect Instagram"}
                </button>
              )}
              {connection ? (
                <button type="button" onClick={() => void disconnect()} disabled={pending}>Disconnect</button>
              ) : null}
            </>
          )}
        {notice ? <p role="status">{notice}</p> : null}
      </article>
      <article>
        <h2>Threads</h2>
        <p>Threads is not connected by this Instagram login. It needs a separate authorization.</p>
      </article>
    </section>
  );
}
