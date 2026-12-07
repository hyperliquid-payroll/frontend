"use client";

import { useCallback, useEffect, useState } from "react";

import { AddressDisplay } from "@/components/AddressDisplay";
import { Pagination } from "@/components/Pagination";
import * as api from "@/lib/api";
import { formatAmount } from "@/lib/format";

const PAGE_SIZE = 20;

export default function DirectoryPage() {
  return (
    <div>
      <div className="card">
        <h2>Directory</h2>
        <p className="muted">
          Every indexed employer and employee - public, read-only visibility into the
          protocol, independent of which wallet is connected.
        </p>
      </div>
      <EmployersSection />
      <EmployeesSection />
    </div>
  );
}

function EmployersSection() {
  const [offset, setOffset] = useState(0);
  const [page, setPage] = useState<api.EmployersPage | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setPage(await api.listEmployers(PAGE_SIZE, offset));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }, [offset]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="card">
      <h2>Employers</h2>
      {error && <p className="error-text">{error}</p>}
      {!page ? (
        <p className="muted">Loading…</p>
      ) : (
        <>
          <table>
            <thead>
              <tr>
                <th>Address</th>
                <th>Idle balance</th>
                <th>Yield shares</th>
              </tr>
            </thead>
            <tbody>
              {page.employers.map((employer) => (
                <tr key={employer.address}>
                  <td>
                    <AddressDisplay address={employer.address} />
                  </td>
                  <td>{formatAmount(employer.balance)}</td>
                  <td>{employer.yield_shares}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination offset={offset} limit={PAGE_SIZE} total={page.total} onOffsetChange={setOffset} />
        </>
      )}
    </div>
  );
}

function EmployeesSection() {
  const [offset, setOffset] = useState(0);
  const [page, setPage] = useState<api.EmployeesPage | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setPage(await api.listAllEmployees(PAGE_SIZE, offset));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }, [offset]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="card">
      <h2>Employees</h2>
      {error && <p className="error-text">{error}</p>}
      {!page ? (
        <p className="muted">Loading…</p>
      ) : (
        <>
          <table>
            <thead>
              <tr>
                <th>Address</th>
                <th>Employer</th>
                <th>Rate / second</th>
              </tr>
            </thead>
            <tbody>
              {page.employees.map((employee) => (
                <tr key={employee.address}>
                  <td>
                    <AddressDisplay address={employee.address} />
                  </td>
                  <td>
                    <AddressDisplay address={employee.employer} />
                  </td>
                  <td>{formatAmount(employee.rate_per_second)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination offset={offset} limit={PAGE_SIZE} total={page.total} onOffsetChange={setOffset} />
        </>
      )}
    </div>
  );
}
