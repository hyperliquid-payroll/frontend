"use client";

import { useState } from "react";

import type { EmployeeView } from "@/lib/api";
import { formatAmount, parseAmount } from "@/lib/format";
import { AddressDisplay } from "./AddressDisplay";

interface EmployeeTableProps {
  employees: EmployeeView[];
  onRemove?: (employee: EmployeeView) => void;
  onUpdateRate?: (employee: EmployeeView, newRateStroops: string) => void;
}

export function EmployeeTable({ employees, onRemove, onUpdateRate }: EmployeeTableProps) {
  if (employees.length === 0) {
    return <p className="muted">No employees registered yet.</p>;
  }

  return (
    <table>
      <thead>
        <tr>
          <th>Employee</th>
          <th>Rate / second</th>
          <th>Est. claimable</th>
          <th>Status</th>
          {(onRemove || onUpdateRate) && <th />}
        </tr>
      </thead>
      <tbody>
        {employees.map((employee) => (
          <tr key={employee.address}>
            <td>
              <AddressDisplay address={employee.address} />
            </td>
            <td>
              {onUpdateRate && employee.active ? (
                <RateEditor
                  employee={employee}
                  onSave={(rate) => onUpdateRate(employee, rate)}
                />
              ) : (
                formatAmount(employee.rate_per_second)
              )}
            </td>
            <td>{formatAmount(employee.estimated_claimable)}</td>
            <td>
              {employee.active ? (
                <span className="badge success">Active</span>
              ) : (
                <span className="badge danger">Removed</span>
              )}
            </td>
            {(onRemove || onUpdateRate) && (
              <td>
                {employee.active && onRemove && (
                  <button onClick={() => onRemove(employee)}>Remove</button>
                )}
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function RateEditor({
  employee,
  onSave,
}: {
  employee: EmployeeView;
  onSave: (newRateStroops: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(formatAmount(employee.rate_per_second));
  const [error, setError] = useState<string | null>(null);

  if (!editing) {
    return (
      <span className="row" style={{ gap: 8, alignItems: "center" }}>
        {formatAmount(employee.rate_per_second)}
        <button onClick={() => setEditing(true)}>Edit</button>
      </span>
    );
  }

  function save() {
    try {
      const stroops = parseAmount(value);
      if (BigInt(stroops) <= 0n) {
        setError("Rate must be positive");
        return;
      }
      setError(null);
      setEditing(false);
      onSave(stroops);
    } catch {
      setError("Enter a valid rate");
    }
  }

  return (
    <span className="row" style={{ gap: 8, alignItems: "center" }}>
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        style={{ width: 100 }}
      />
      <button onClick={save}>Save</button>
      <button onClick={() => setEditing(false)}>Cancel</button>
      {error && <span className="error-text">{error}</span>}
    </span>
  );
}
