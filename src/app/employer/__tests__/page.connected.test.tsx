import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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
import * as vault from "@/lib/payrollVault";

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

  it("calls registerEmployer with the connected address when clicked", async () => {
    vi.mocked(api.getEmployer).mockRejectedValue(new api.ApiError("not found", 404));
    vi.mocked(api.listEmployeesForEmployer).mockResolvedValue([]);
    vi.mocked(vault.registerEmployer).mockResolvedValue(undefined);

    render(<EmployerPage />);
    await waitFor(() =>
      screen.getByRole("button", { name: /register as employer/i }),
    );

    fireEvent.click(screen.getByRole("button", { name: /register as employer/i }));

    await waitFor(() => expect(vault.registerEmployer).toHaveBeenCalledWith(EMPLOYER));
  });

  it("calls deposit with the parsed stroop amount when the Deposit button is clicked", async () => {
    vi.mocked(api.getEmployer).mockResolvedValue({
      address: EMPLOYER,
      balance: "0",
      yield_shares: "0",
      updated_at: "2024-01-01T00:00:00Z",
    });
    vi.mocked(api.listEmployeesForEmployer).mockResolvedValue([]);
    vi.mocked(vault.deposit).mockResolvedValue(undefined);

    render(<EmployerPage />);
    // Several AmountFields share the "0.00" placeholder once an employer
    // is indexed (deposit, employee rate, allocate, divest); the deposit
    // one is the first in document order.
    await waitFor(() => screen.getAllByPlaceholderText("0.00"));
    const depositInput = screen.getAllByPlaceholderText("0.00")[0];

    fireEvent.change(depositInput, { target: { value: "2.5" } });
    fireEvent.click(screen.getByRole("button", { name: /^deposit$/i }));

    await waitFor(() => expect(vault.deposit).toHaveBeenCalledWith(EMPLOYER, "25000000"));
  });
});
