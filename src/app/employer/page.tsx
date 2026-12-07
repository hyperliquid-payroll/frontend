"use client";

import { useCallback, useEffect, useState } from "react";

import { AddressDisplay } from "@/components/AddressDisplay";
import { AmountField } from "@/components/AmountField";
import { ConnectPrompt } from "@/components/ConnectPrompt";
import { EmployeeTable } from "@/components/EmployeeTable";
import { useWallet } from "@/context/WalletContext";
import { useAsyncAction } from "@/hooks/useAsyncAction";
import * as api from "@/lib/api";
import { formatAmount } from "@/lib/format";
import * as vault from "@/lib/payrollVault";

export default function EmployerPage() {
  const { address } = useWallet();
  const [employer, setEmployer] = useState<api.EmployerView | null>(null);
  const [employees, setEmployees] = useState<api.EmployeeView[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  // Distinguishes "haven't checked yet" from "checked, not registered" -
  // employer stays null in both cases, so without this the page would
  // flash the registration prompt while the first fetch is still in flight.
  const [loading, setLoading] = useState(true);

  const [depositAmount, setDepositAmount] = useState<string | null>(null);
  const [newEmployeeAddress, setNewEmployeeAddress] = useState("");
  const [newEmployeeRate, setNewEmployeeRate] = useState<string | null>(null);
  const [allocateAmount, setAllocateAmount] = useState<string | null>(null);
  const [divestShares, setDivestShares] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!address) return;
    setLoadError(null);
    try {
      const employerData = await api.getEmployer(address).catch((err) => {
        if (err instanceof api.ApiError && err.status === 404) return null;
        throw err;
      });
      const employeeList = employerData
        ? await api.listEmployeesForEmployer(address).catch(() => [])
        : [];
      setEmployer(employerData);
      setEmployees(employeeList);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, [address]);

  useEffect(() => {
    // Reset so a wallet switch doesn't briefly show the previous
    // address's employer/employee data under the new address.
    setLoading(true);
    setEmployer(null);
    setEmployees([]);
    refresh();
  }, [refresh]);

  const registerAction = useAsyncAction(async () => {
    if (!address) return;
    await vault.registerEmployer(address);
    await refresh();
  });

  const depositAction = useAsyncAction(async () => {
    if (!address || !depositAmount) return;
    await vault.deposit(address, depositAmount);
    await refresh();
  });

  const addEmployeeAction = useAsyncAction(async () => {
    if (!address || !newEmployeeAddress || !newEmployeeRate) return;
    await vault.registerEmployee(address, newEmployeeAddress, newEmployeeRate);
    setNewEmployeeAddress("");
    await refresh();
  });

  const removeEmployeeAction = useAsyncAction(async (employeeAddress: string) => {
    if (!address) return;
    await vault.removeEmployee(address, employeeAddress);
    await refresh();
  });

  const updateRateAction = useAsyncAction(
    async (employeeAddress: string, newRateStroops: string) => {
      if (!address) return;
      await vault.updateEmployeeRate(address, employeeAddress, newRateStroops);
      await refresh();
    },
  );

  const allocateAction = useAsyncAction(async () => {
    if (!address || !allocateAmount) return;
    await vault.allocateToYield(address, allocateAmount);
    await refresh();
  });

  const divestAction = useAsyncAction(async () => {
    if (!address || !divestShares) return;
    await vault.divestFromYield(address, divestShares);
    await refresh();
  });

  if (!address) {
    return (
      <ConnectPrompt
        title="Employer dashboard"
        message="Connect your wallet to manage your treasury and employees."
      />
    );
  }

  if (loading) {
    return (
      <div className="card">
        <h2>Treasury</h2>
        <p className="muted">Loading…</p>
      </div>
    );
  }

  return (
    <div>
      <div className="card">
        <h2>Treasury</h2>
        <p className="muted">
          Connected as <AddressDisplay address={address} />
        </p>
        {loadError && <p className="error-text">{loadError}</p>}

        {employer ? (
          <>
            <p>
              Idle balance: <strong>{formatAmount(employer.balance)}</strong> USDC
            </p>
            <p className="muted">Yield shares: {employer.yield_shares}</p>
          </>
        ) : (
          <div>
            <p className="muted">You haven&apos;t registered as an employer yet.</p>
            <button className="primary" onClick={registerAction.run} disabled={registerAction.pending}>
              {registerAction.pending ? "Registering…" : "Register as employer"}
            </button>
            {registerAction.error && <p className="error-text">{registerAction.error}</p>}
          </div>
        )}

        {employer && (
          <div className="row">
            <AmountField label="Deposit amount (USDC)" onChange={setDepositAmount} />
            <button
              className="primary"
              onClick={depositAction.run}
              disabled={!depositAmount || depositAction.pending}
            >
              {depositAction.pending ? "Depositing…" : "Deposit"}
            </button>
          </div>
        )}
        {depositAction.error && <p className="error-text">{depositAction.error}</p>}
      </div>

      {employer && (
        <>
          <div className="card">
            <h2>Employees</h2>
            <EmployeeTable
              employees={employees}
              onRemove={(employee) => removeEmployeeAction.run(employee.address)}
              onUpdateRate={(employee, newRate) =>
                updateRateAction.run(employee.address, newRate)
              }
            />
            {removeEmployeeAction.error && (
              <p className="error-text">{removeEmployeeAction.error}</p>
            )}
            {updateRateAction.error && <p className="error-text">{updateRateAction.error}</p>}

            <h3>Add employee</h3>
            <div className="row">
              <div className="field" style={{ flex: 1 }}>
                <label>Employee address</label>
                <input
                  value={newEmployeeAddress}
                  onChange={(e) => setNewEmployeeAddress(e.target.value)}
                  placeholder="G..."
                />
              </div>
              <AmountField label="Rate (USDC / second)" onChange={setNewEmployeeRate} />
              <button
                className="primary"
                onClick={addEmployeeAction.run}
                disabled={!newEmployeeAddress || !newEmployeeRate || addEmployeeAction.pending}
              >
                {addEmployeeAction.pending ? "Adding…" : "Add employee"}
              </button>
            </div>
            {addEmployeeAction.error && <p className="error-text">{addEmployeeAction.error}</p>}
          </div>

          <div className="card">
            <h2>Yield</h2>
            <p className="muted">
              Move idle balance into the configured yield pool, or redeem shares back into idle
              balance.
            </p>
            <div className="row">
              <AmountField label="Allocate (USDC)" onChange={setAllocateAmount} />
              <button
                className="primary"
                onClick={allocateAction.run}
                disabled={!allocateAmount || allocateAction.pending}
              >
                {allocateAction.pending ? "Allocating…" : "Allocate to yield"}
              </button>
            </div>
            {allocateAction.error && <p className="error-text">{allocateAction.error}</p>}

            <div className="row">
              <AmountField label="Divest (shares)" onChange={setDivestShares} />
              <button onClick={divestAction.run} disabled={!divestShares || divestAction.pending}>
                {divestAction.pending ? "Divesting…" : "Divest from yield"}
              </button>
            </div>
            {divestAction.error && <p className="error-text">{divestAction.error}</p>}
          </div>
        </>
      )}
    </div>
  );
}
