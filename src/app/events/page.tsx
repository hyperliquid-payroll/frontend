"use client";

import { useCallback, useEffect, useState } from "react";

import { Pagination } from "@/components/Pagination";
import * as api from "@/lib/api";

const PAGE_SIZE = 50;

const EVENT_LABELS: Record<string, string> = {
  emp_reg: "Employer registered",
  deposit: "Deposit",
  emp_add: "Employee registered",
  rate_set: "Employee rate updated",
  emp_rm: "Employee removed",
  claim: "Claim",
  paused: "Pause toggled",
  admin: "Admin transferred",
  fee_set: "Fee rate set",
  fee_wd: "Fees withdrawn",
  yld_in: "Allocated to yield",
  yld_out: "Divested from yield",
};

function shortenHash(hash: string): string {
  return hash.length > 12 ? `${hash.slice(0, 8)}…` : hash;
}

export default function EventsPage() {
  const [offset, setOffset] = useState(0);
  const [page, setPage] = useState<api.EventsPage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setPage(await api.listEvents(PAGE_SIZE, offset));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, [offset]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <div className="card">
      <h2>Vault activity</h2>
      <p className="muted">
        Raw indexed event log from treasury-router, newest first - every deposit, claim,
        registration, and admin action payroll_vault has published.
      </p>
      <button onClick={refresh} disabled={loading}>
        {loading ? "Refreshing…" : "Refresh"}
      </button>
      {error && <p className="error-text">{error}</p>}

      {!page || page.events.length === 0 ? (
        <p className="muted">No events indexed yet.</p>
      ) : (
        <>
          <table>
            <thead>
              <tr>
                <th>Ledger</th>
                <th>Event</th>
                <th>Details</th>
                <th>Tx</th>
                <th>Closed at</th>
              </tr>
            </thead>
            <tbody>
              {page.events.map((event) => (
                <tr key={event.id}>
                  <td className="muted">{event.ledger}</td>
                  <td>{EVENT_LABELS[event.event_type] ?? event.event_type}</td>
                  <td className="muted">{event.data_json}</td>
                  <td className="muted">
                    <code className="address" title={event.tx_hash}>
                      {shortenHash(event.tx_hash)}
                    </code>
                  </td>
                  <td className="muted">{new Date(event.ledger_closed_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination
            offset={offset}
            limit={PAGE_SIZE}
            total={page.total}
            onOffsetChange={setOffset}
          />
        </>
      )}
    </div>
  );
}
