import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import EmployerPage from "../page";

const EMPLOYER = "GEMPLOYER1234567890ABCDEFGHIJKLMNOPQRSTUV";

vi.mock("@/context/WalletContext", () => ({
  useWallet: () => ({ address: EMPLOYER, connecting: false, error: null, connect: vi.fn(), disconnect: vi.fn() }),
}));

vi.mock("@/lib/api", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api")>("@/lib/api");
  return { ...actual, getEmployer: vi.fn(), listEmployeesForEmployer: vi.fn() };
});

vi.mock("@/lib/payrollVault", () => ({
  registerEmployer: vi.fn(),
  deposit: vi.fn(),
}));

import * as api from "@/lib/api";

describe("EmployerPage (connected)", () => {
  it("shows the registration prompt when no employer is indexed yet", async () => {
    vi.mocked(api.getEmployer).mockRejectedValue(new api.ApiError("not found", 404));
    vi.mocked(api.listEmployeesForEmployer).mockResolvedValue([]);

    render(<EmployerPage />);

    await waitFor(() =>
      expect(screen.getByText(/haven't registered as an employer yet/i)).toBeInTheDocument(),
    );
    expect(screen.getByRole("button", { name: /register as employer/i })).toBeInTheDocument();
  });

  it("shows the idle balance once an employer is indexed", async () => {
    vi.mocked(api.getEmployer).mockResolvedValue({
      address: EMPLOYER,
      balance: "15000000",
      yield_shares: "0",
      updated_at: "2024-01-01T00:00:00Z",
    });
    vi.mocked(api.listEmployeesForEmployer).mockResolvedValue([]);

    render(<EmployerPage />);

    await waitFor(() => expect(screen.getByText("1.5")).toBeInTheDocument());
    expect(screen.queryByRole("button", { name: /register as employer/i })).not.toBeInTheDocument();
  });

  it("surfaces a non-404 load error", async () => {
    vi.mocked(api.getEmployer).mockRejectedValue(new Error("network down"));
    vi.mocked(api.listEmployeesForEmployer).mockResolvedValue([]);

    render(<EmployerPage />);

    await waitFor(() => expect(screen.getByText("network down")).toBeInTheDocument());
  });
});
