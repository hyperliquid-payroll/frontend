import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { EmployeeTable } from "../EmployeeTable";
import type { EmployeeView } from "@/lib/api";

function employee(overrides: Partial<EmployeeView> = {}): EmployeeView {
  return {
    address: "GEMPLOYEE1234567890ABCDEFGHIJKLMNOPQRSTUV",
    employer: "GEMPLOYER",
    rate_per_second: "100",
    last_claim_time: 1_700_000_000,
    active: true,
    updated_at: "2024-01-01T00:00:00Z",
    estimated_claimable: "5000000",
    ...overrides,
  };
}

describe("EmployeeTable", () => {
  it("shows a placeholder message when there are no employees", () => {
    render(<EmployeeTable employees={[]} />);
    expect(screen.getByText(/no employees registered yet/i)).toBeInTheDocument();
  });

  it("renders a row per employee with formatted amounts", () => {
    render(<EmployeeTable employees={[employee()]} />);
    expect(screen.getByText("0.00001")).toBeInTheDocument(); // rate_per_second
    expect(screen.getByText("0.5")).toBeInTheDocument(); // estimated_claimable
    expect(screen.getByText("Active")).toBeInTheDocument();
  });

  it("shows a Removed badge and no remove button for inactive employees", () => {
    const onRemove = vi.fn();
    render(<EmployeeTable employees={[employee({ active: false })]} onRemove={onRemove} />);
    expect(screen.getByText("Removed")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /remove/i })).not.toBeInTheDocument();
  });

  it("calls onRemove with the employee when the Remove button is clicked", () => {
    const onRemove = vi.fn();
    const emp = employee();
    render(<EmployeeTable employees={[emp]} onRemove={onRemove} />);

    fireEvent.click(screen.getByRole("button", { name: /remove/i }));
    expect(onRemove).toHaveBeenCalledWith(emp);
  });
});
