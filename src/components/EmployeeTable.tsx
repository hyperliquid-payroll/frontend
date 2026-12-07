import type { EmployeeView } from "@/lib/api";
import { formatAmount } from "@/lib/format";
import { AddressDisplay } from "./AddressDisplay";

interface EmployeeTableProps {
  employees: EmployeeView[];
  onRemove?: (employee: EmployeeView) => void;
}

export function EmployeeTable({ employees, onRemove }: EmployeeTableProps) {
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
          {onRemove && <th />}
        </tr>
      </thead>
      <tbody>
        {employees.map((employee) => (
          <tr key={employee.address}>
            <td>
              <AddressDisplay address={employee.address} />
            </td>
            <td>{formatAmount(employee.rate_per_second)}</td>
            <td>{formatAmount(employee.estimated_claimable)}</td>
            <td>{employee.active ? <span className="badge success">Active</span> : <span className="badge danger">Removed</span>}</td>
            {onRemove && (
              <td>
                {employee.active && (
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
