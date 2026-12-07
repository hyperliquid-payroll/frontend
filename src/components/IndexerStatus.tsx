"use client";

import { useEffect, useState } from "react";

import * as api from "@/lib/api";

/** Indexed events older than this are flagged stale - a rough signal
 * that the backend's poll loop (default every 5s) may have stalled. */
const STALE_THRESHOLD_MS = 60_000;

export function IndexerStatus() {
  const [status, setStatus] = useState<api.StatusView | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .getStatus()
      .then((s) => {
        if (!cancelled) setStatus(s);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return <span className="badge danger">Backend unreachable</span>;
  }
  if (!status || status.last_indexed_ledger === null) {
    return <span className="badge warning">Indexer starting…</span>;
  }

  const lastEventAt = status.last_event_indexed_at
    ? new Date(status.last_event_indexed_at).getTime()
    : null;
  const stale = lastEventAt !== null && Date.now() - lastEventAt > STALE_THRESHOLD_MS;

  return (
    <span
      className={stale ? "badge warning" : "badge success"}
      title={`Last indexed ledger: ${status.last_indexed_ledger}`}
    >
      Ledger {status.last_indexed_ledger}
      {stale ? " (stale)" : ""}
    </span>
  );
}
