"use client";

import { useCallback, useEffect, useState } from "react";

import { AddressDisplay } from "@/components/AddressDisplay";
import { AmountField } from "@/components/AmountField";
import { ConnectPrompt } from "@/components/ConnectPrompt";
import { StatusBadge } from "@/components/StatusBadge";
import { useWallet } from "@/context/WalletContext";
import { useAsyncAction } from "@/hooks/useAsyncAction";
import * as api from "@/lib/api";
import { formatAmount } from "@/lib/format";
import * as vault from "@/lib/payrollVault";

export default function EmployeePage() {
  const { address } = useWallet();
  const [employee, setEmployee] = useState<api.EmployeeView | null>(null);
  const [withdrawals, setWithdrawals] = useState<api.WithdrawalView[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [withdrawAmount, setWithdrawAmount] = useState<string | null>(null);
  // Distinguishes "haven't checked yet" from "checked, no stream found" -
  // employee stays null in both cases otherwise.
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!address) return;
    setLoadError(null);
    try {
      const employeeData = await api.getEmployee(address).catch((err) => {
        if (err instanceof api.ApiError && err.status === 404) return null;
        throw err;
      });
      const withdrawalList = await api.listWithdrawalsForEmployee(address).catch(() => []);
      setEmployee(employeeData);
      setWithdrawals(withdrawalList);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, [address]);

  useEffect(() => {
    setLoading(true);
    setEmployee(null);
    setWithdrawals([]);
    refresh();
  }, [refresh]);

  const claimAction = useAsyncAction(async () => {
    if (!address) return;
    await vault.claim(address);
    await refresh();
  });

  const withdrawAction = useAsyncAction(async () => {
    if (!address || !withdrawAmount) return;
    const withdrawal = await api.createWithdrawal({
      employee: address,
      amount: withdrawAmount,
      assetCode: "USDC",
    });
    if (withdrawal.interactive_url) {
      window.open(withdrawal.interactive_url, "_blank", "noopener,noreferrer");
    }
    setWithdrawAmount(null);
    await refresh();
  });

  const refreshWithdrawalAction = useAsyncAction(async (id: string) => {
    await api.getWithdrawal(id, true);
    await refresh();
  });

  if (!address) {
    return (
      <ConnectPrompt
        title="Employee dashboard"
        message="Connect your wallet to view your stream and claim your salary."
      />
    );
  }

  if (loading) {
    return (
      <div className="card">
        <h2>Employee dashboard</h2>
        <p className="muted">Loading…</p>
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="card">
        <h2>Employee dashboard</h2>
        <p className="muted">
          Connected as <AddressDisplay address={address} />
        </p>
        {loadError && <p className="error-text">{loadError}</p>}
        <p className="muted">No active salary stream found for this address.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="card">
        <h2>Your stream</h2>
        <p className="muted">
          Connected as <AddressDisplay address={address} />
        </p>
        <p>
          Employer: <AddressDisplay address={employee.employer} />
        </p>
        <p className="muted">Rate: {formatAmount(employee.rate_per_second)} USDC / second</p>
        <p>
          Estimated claimable: <strong>{formatAmount(employee.estimated_claimable)}</strong> USDC
        </p>
        <button className="primary" onClick={claimAction.run} disabled={claimAction.pending}>
          {claimAction.pending ? "Claiming…" : "Claim"}
        </button>
        {claimAction.error && <p className="error-text">{claimAction.error}</p>}
      </div>

      <div className="card">
        <h2>Withdraw to your bank or mobile money</h2>
        <p className="muted">
          Starts an interactive withdrawal with our Stellar anchor partner; you&apos;ll finish it
          on their page.
        </p>
        <div className="row">
          <AmountField label="Amount (USDC)" onChange={setWithdrawAmount} />
          <button
            className="primary"
            onClick={withdrawAction.run}
            disabled={!withdrawAmount || withdrawAction.pending}
          >
            {withdrawAction.pending ? "Starting…" : "Start withdrawal"}
          </button>
        </div>
        {withdrawAction.error && <p className="error-text">{withdrawAction.error}</p>}

        <h3>History</h3>
        {withdrawals.length === 0 ? (
          <p className="muted">No withdrawals yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Amount</th>
                <th>Status</th>
                <th>Created</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {withdrawals.map((w) => (
                <tr key={w.id}>
                  <td>{formatAmount(w.amount)}</td>
                  <td>
                    <StatusBadge status={w.status} />
                  </td>
                  <td className="muted">{new Date(w.created_at).toLocaleString()}</td>
                  <td>
                    {w.status === "anchor_pending" && (
                      <div className="row" style={{ gap: 8 }}>
                        {w.interactive_url && (
                          <a href={w.interactive_url} target="_blank" rel="noopener noreferrer">
                            Continue
                          </a>
                        )}
                        <button
                          onClick={() => refreshWithdrawalAction.run(w.id)}
                          disabled={refreshWithdrawalAction.pending}
                        >
                          Refresh
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {refreshWithdrawalAction.error && (
          <p className="error-text">{refreshWithdrawalAction.error}</p>
        )}
      </div>
    </div>
  );
}
