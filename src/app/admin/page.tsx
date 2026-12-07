"use client";

import { useCallback, useEffect, useState } from "react";

import { AddressDisplay } from "@/components/AddressDisplay";
import { ConnectPrompt } from "@/components/ConnectPrompt";
import { useWallet } from "@/context/WalletContext";
import { useAsyncAction } from "@/hooks/useAsyncAction";
import { formatAmount } from "@/lib/format";
import * as vault from "@/lib/payrollVault";

export default function AdminPage() {
  const { address } = useWallet();
  const [currentAdmin, setCurrentAdmin] = useState<string | null>(null);
  const [paused, setPausedState] = useState<boolean | null>(null);
  const [feeBps, setFeeBpsState] = useState<string | null>(null);
  const [feesAccrued, setFeesAccrued] = useState<string | null>(null);
  const [yieldPool, setYieldPoolState] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [newFeeBps, setNewFeeBps] = useState("");
  const [feeRecipient, setFeeRecipient] = useState("");
  const [newYieldPool, setNewYieldPool] = useState("");
  const [newAdmin, setNewAdmin] = useState("");

  const refresh = useCallback(async () => {
    if (!address) return;
    setLoadError(null);
    try {
      const [adminAddr, isPausedResult, feeBpsResult, feesAccruedResult] = await Promise.all([
        vault.admin(address),
        vault.isPaused(address),
        vault.feeBps(address),
        vault.feesAccrued(address),
      ]);
      setCurrentAdmin(adminAddr);
      setPausedState(isPausedResult);
      setFeeBpsState(feeBpsResult);
      setFeesAccrued(feesAccruedResult);
      const pool = await vault.yieldPool(address).catch(() => null);
      setYieldPoolState(pool);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : String(err));
    }
  }, [address]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const togglePausedAction = useAsyncAction(async () => {
    if (!address || paused === null) return;
    await vault.setPaused(address, !paused);
    await refresh();
  });

  const setFeeAction = useAsyncAction(async () => {
    if (!address || !newFeeBps) return;
    await vault.setFeeBps(address, newFeeBps);
    setNewFeeBps("");
    await refresh();
  });

  const withdrawFeesAction = useAsyncAction(async () => {
    if (!address || !feeRecipient) return;
    await vault.withdrawFees(address, feeRecipient);
    await refresh();
  });

  const setYieldPoolAction = useAsyncAction(async () => {
    if (!address || !newYieldPool) return;
    await vault.setYieldPool(address, newYieldPool);
    setNewYieldPool("");
    await refresh();
  });

  const transferAdminAction = useAsyncAction(async () => {
    if (!address || !newAdmin) return;
    await vault.transferAdmin(address, newAdmin);
    setNewAdmin("");
    await refresh();
  });

  if (!address) {
    return (
      <ConnectPrompt title="Admin panel" message="Connect your wallet to manage the vault." />
    );
  }

  const isAdmin = currentAdmin !== null && currentAdmin === address;

  return (
    <div>
      <div className="card">
        <h2>Vault admin</h2>
        {loadError && <p className="error-text">{loadError}</p>}
        {currentAdmin && (
          <p className="muted">
            Current admin: <AddressDisplay address={currentAdmin} />{" "}
            {isAdmin ? (
              <span className="badge success">You</span>
            ) : (
              <span className="badge warning">Not you - actions below will be rejected</span>
            )}
          </p>
        )}
      </div>

      <div className="card">
        <h2>Pause</h2>
        <p className="muted">Halts deposits, claims, and yield allocation in an emergency.</p>
        <p>
          Status:{" "}
          {paused === null ? (
            "…"
          ) : paused ? (
            <span className="badge danger">Paused</span>
          ) : (
            <span className="badge success">Active</span>
          )}
        </p>
        <button onClick={togglePausedAction.run} disabled={paused === null || togglePausedAction.pending}>
          {togglePausedAction.pending ? "Updating…" : paused ? "Unpause" : "Pause"}
        </button>
        {togglePausedAction.error && <p className="error-text">{togglePausedAction.error}</p>}
      </div>

      <div className="card">
        <h2>Protocol fee</h2>
        <p className="muted">Current: {feeBps ?? "…"} bps (1 bps = 0.01%)</p>
        <div className="row">
          <div className="field">
            <label>New fee (bps, 0-10000)</label>
            <input value={newFeeBps} onChange={(e) => setNewFeeBps(e.target.value)} placeholder="250" />
          </div>
          <button onClick={setFeeAction.run} disabled={!newFeeBps || setFeeAction.pending}>
            {setFeeAction.pending ? "Setting…" : "Set fee"}
          </button>
        </div>
        {setFeeAction.error && <p className="error-text">{setFeeAction.error}</p>}

        <p className="muted">
          Accrued, not yet withdrawn: {feesAccrued ? formatAmount(feesAccrued) : "…"} USDC
        </p>
        <div className="row">
          <div className="field" style={{ flex: 1 }}>
            <label>Withdraw to</label>
            <input value={feeRecipient} onChange={(e) => setFeeRecipient(e.target.value)} placeholder="G..." />
          </div>
          <button onClick={withdrawFeesAction.run} disabled={!feeRecipient || withdrawFeesAction.pending}>
            {withdrawFeesAction.pending ? "Withdrawing…" : "Withdraw fees"}
          </button>
        </div>
        {withdrawFeesAction.error && <p className="error-text">{withdrawFeesAction.error}</p>}
      </div>

      <div className="card">
        <h2>Yield pool</h2>
        <p className="muted">
          Current: {yieldPool ? <AddressDisplay address={yieldPool} /> : "not configured"}
        </p>
        <div className="row">
          <div className="field" style={{ flex: 1 }}>
            <label>New yield pool contract</label>
            <input
              value={newYieldPool}
              onChange={(e) => setNewYieldPool(e.target.value)}
              placeholder="C..."
            />
          </div>
          <button onClick={setYieldPoolAction.run} disabled={!newYieldPool || setYieldPoolAction.pending}>
            {setYieldPoolAction.pending ? "Setting…" : "Set yield pool"}
          </button>
        </div>
        {setYieldPoolAction.error && <p className="error-text">{setYieldPoolAction.error}</p>}
      </div>

      <div className="card">
        <h2>Transfer admin</h2>
        <p className="muted">Hands admin control to a new address. This cannot be undone by you.</p>
        <div className="row">
          <div className="field" style={{ flex: 1 }}>
            <label>New admin address</label>
            <input value={newAdmin} onChange={(e) => setNewAdmin(e.target.value)} placeholder="G..." />
          </div>
          <button onClick={transferAdminAction.run} disabled={!newAdmin || transferAdminAction.pending}>
            {transferAdminAction.pending ? "Transferring…" : "Transfer admin"}
          </button>
        </div>
        {transferAdminAction.error && <p className="error-text">{transferAdminAction.error}</p>}
      </div>
    </div>
  );
}
