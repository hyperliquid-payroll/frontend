import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { StatusBadge } from "../StatusBadge";
import type { WithdrawalStatus } from "@/lib/api";

describe("StatusBadge", () => {
  const cases: Array<[WithdrawalStatus, string]> = [
    ["requested", "Requested"],
    ["anchor_pending", "Pending"],
    ["anchor_completed", "Completed"],
    ["failed", "Failed"],
  ];

  it.each(cases)("renders %s as %s", (status, label) => {
    render(<StatusBadge status={status} />);
    expect(screen.getByText(label)).toBeInTheDocument();
  });

  it("uses a danger style for failed", () => {
    render(<StatusBadge status="failed" />);
    expect(screen.getByText("Failed").className).toContain("danger");
  });

  it("uses a success style for anchor_completed", () => {
    render(<StatusBadge status="anchor_completed" />);
    expect(screen.getByText("Completed").className).toContain("success");
  });
});
