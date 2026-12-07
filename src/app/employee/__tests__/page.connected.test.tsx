import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import EmployeePage from "../page";

const EMPLOYEE = "GEMPLOYEE1234567890ABCDEFGHIJKLMNOPQRSTUV";
const EMPLOYER = "GEMPLOYER1234567890ABCDEFGHIJKLMNOPQRSTUV";

vi.mock("@/context/WalletContext", () => ({
  useWallet: () => ({ address: EMPLOYEE, connecting: false, error: null, connect: vi.fn(), disconnect: vi.fn() }),
}));

vi.mock("@/lib/api", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api")>("@/lib/api");
  return { ...actual, getEmployee: vi.fn(), listWithdrawalsForEmployee: vi.fn() };
});

vi.mock("@/lib/payrollVault", () => ({
  claim: vi.fn(),
}));

import * as api from "@/lib/api";

describe("EmployeePage (connected)", () => {
  it("shows 'no stream found' when no employee is indexed", async () => {
    vi.mocked(api.getEmployee).mockRejectedValue(new api.ApiError("not found", 404));
    vi.mocked(api.listWithdrawalsForEmployee).mockResolvedValue([]);

    render(<EmployeePage />);

    await waitFor(() =>
      expect(screen.getByText(/no active salary stream found/i)).toBeInTheDocument(),
    );
  });

  it("shows the stream's employer and rate once indexed", async () => {
    vi.mocked(api.getEmployee).mockResolvedValue({
      address: EMPLOYEE,
      employer: EMPLOYER,
      rate_per_second: "100",
      last_claim_time: 1_700_000_000,
      active: true,
      updated_at: "2024-01-01T00:00:00Z",
      estimated_claimable: "5000000",
    });
    vi.mocked(api.listWithdrawalsForEmployee).mockResolvedValue([]);

    render(<EmployeePage />);

    await waitFor(() => expect(screen.getByText("0.5")).toBeInTheDocument());
    expect(screen.getByRole("button", { name: /claim/i })).toBeInTheDocument();
  });

  it("shows withdrawal history once loaded", async () => {
    vi.mocked(api.getEmployee).mockResolvedValue({
      address: EMPLOYEE,
      employer: EMPLOYER,
      rate_per_second: "100",
      last_claim_time: 1_700_000_000,
      active: true,
      updated_at: "2024-01-01T00:00:00Z",
      estimated_claimable: "0",
    });
    vi.mocked(api.listWithdrawalsForEmployee).mockResolvedValue([
      {
        id: "wd-1",
        employee: EMPLOYEE,
        amount: "10000000",
        status: "anchor_completed",
        anchor_transaction_id: "anchor-tx-1",
        interactive_url: null,
        created_at: "2024-01-01T00:00:00Z",
        updated_at: "2024-01-01T00:00:00Z",
      },
    ]);

    render(<EmployeePage />);

    await waitFor(() => expect(screen.getByText("Completed")).toBeInTheDocument());
  });
});
