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
  registerEmployee: vi.fn(),
  removeEmployee: vi.fn(),
  updateEmployeeRate: vi.fn(),
  allocateToYield: vi.fn(),
  divestFromYield: vi.fn(),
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

  it("surfaces a rejected deposit's error message instead of silently failing", async () => {
    vi.mocked(api.getEmployer).mockResolvedValue({
      address: EMPLOYER,
      balance: "0",
      yield_shares: "0",
      updated_at: "2024-01-01T00:00:00Z",
    });
    vi.mocked(api.listEmployeesForEmployer).mockResolvedValue([]);
    vi.mocked(vault.deposit).mockRejectedValue(new Error("user rejected the transaction"));

    render(<EmployerPage />);
    await waitFor(() => screen.getAllByPlaceholderText("0.00"));

    fireEvent.change(screen.getAllByPlaceholderText("0.00")[0], { target: { value: "2.5" } });
    fireEvent.click(screen.getByRole("button", { name: /^deposit$/i }));

    await waitFor(() =>
      expect(screen.getByText("user rejected the transaction")).toBeInTheDocument(),
    );
  });

  it("calls registerEmployee with the entered address and rate", async () => {
    const newEmployee = "GNEWEMPLOYEE1234567890ABCDEFGHIJKLMNOPQR";
    vi.mocked(api.getEmployer).mockResolvedValue({
      address: EMPLOYER,
      balance: "0",
      yield_shares: "0",
      updated_at: "2024-01-01T00:00:00Z",
    });
    vi.mocked(api.listEmployeesForEmployer).mockResolvedValue([]);
    vi.mocked(vault.registerEmployee).mockResolvedValue(undefined);

    render(<EmployerPage />);
    await waitFor(() => screen.getByPlaceholderText("G..."));

    fireEvent.change(screen.getByPlaceholderText("G..."), { target: { value: newEmployee } });
    // The rate AmountField is the only "0.00" input while the employer
    // has no existing employees yet (deposit's own field uses a
    // different flow above, but on a fresh render both coexist - target
    // by its position: deposit field first, then the rate field).
    const rateInput = screen.getAllByPlaceholderText("0.00")[1];
    fireEvent.change(rateInput, { target: { value: "0.00001" } });
    fireEvent.click(screen.getByRole("button", { name: "Add employee" }));

    await waitFor(() =>
      expect(vault.registerEmployee).toHaveBeenCalledWith(EMPLOYER, newEmployee, "100"),
    );
  });

  it("calls allocateToYield with the parsed stroop amount", async () => {
    vi.mocked(api.getEmployer).mockResolvedValue({
      address: EMPLOYER,
      balance: "100000000",
      yield_shares: "0",
      updated_at: "2024-01-01T00:00:00Z",
    });
    vi.mocked(api.listEmployeesForEmployer).mockResolvedValue([]);
    vi.mocked(vault.allocateToYield).mockResolvedValue("1000000");

    render(<EmployerPage />);
    await waitFor(() => screen.getByRole("button", { name: /allocate to yield/i }));

    // Deposit (0), rate (1), allocate (2), divest (3) - all share "0.00".
    const allocateInput = screen.getAllByPlaceholderText("0.00")[2];
    fireEvent.change(allocateInput, { target: { value: "5" } });
    fireEvent.click(screen.getByRole("button", { name: /allocate to yield/i }));

    await waitFor(() =>
      expect(vault.allocateToYield).toHaveBeenCalledWith(EMPLOYER, "50000000"),
    );
  });

  it("calls divestFromYield with the parsed stroop share amount", async () => {
    vi.mocked(api.getEmployer).mockResolvedValue({
      address: EMPLOYER,
      balance: "0",
      yield_shares: "1000000",
      updated_at: "2024-01-01T00:00:00Z",
    });
    vi.mocked(api.listEmployeesForEmployer).mockResolvedValue([]);
    vi.mocked(vault.divestFromYield).mockResolvedValue("5000000");

    render(<EmployerPage />);
    await waitFor(() => screen.getByRole("button", { name: /divest from yield/i }));

    const divestInput = screen.getAllByPlaceholderText("0.00")[3];
    fireEvent.change(divestInput, { target: { value: "0.5" } });
    fireEvent.click(screen.getByRole("button", { name: /divest from yield/i }));

    await waitFor(() =>
      expect(vault.divestFromYield).toHaveBeenCalledWith(EMPLOYER, "5000000"),
    );
  });

  it("calls removeEmployee for the clicked row and refreshes the list", async () => {
    const employee = {
      address: "GEMPLOYEE1234567890ABCDEFGHIJKLMNOPQRSTUV",
      employer: EMPLOYER,
      rate_per_second: "100",
      last_claim_time: 0,
      active: true,
      updated_at: "2024-01-01T00:00:00Z",
      estimated_claimable: "0",
    };
    vi.mocked(api.getEmployer).mockResolvedValue({
      address: EMPLOYER,
      balance: "0",
      yield_shares: "0",
      updated_at: "2024-01-01T00:00:00Z",
    });
    vi.mocked(api.listEmployeesForEmployer).mockResolvedValue([employee]);
    vi.mocked(vault.removeEmployee).mockResolvedValue(undefined);

    render(<EmployerPage />);
    await waitFor(() => screen.getByRole("button", { name: "Remove" }));

    fireEvent.click(screen.getByRole("button", { name: "Remove" }));

    await waitFor(() =>
      expect(vault.removeEmployee).toHaveBeenCalledWith(EMPLOYER, employee.address),
    );
    // Refreshed after the action, not just called once up front.
    expect(api.listEmployeesForEmployer).toHaveBeenCalledTimes(2);
  });

  it("calls updateEmployeeRate with the parsed stroop rate from the row editor", async () => {
    const employee = {
      address: "GEMPLOYEE1234567890ABCDEFGHIJKLMNOPQRSTUV",
      employer: EMPLOYER,
      rate_per_second: "100",
      last_claim_time: 0,
      active: true,
      updated_at: "2024-01-01T00:00:00Z",
      estimated_claimable: "0",
    };
    vi.mocked(api.getEmployer).mockResolvedValue({
      address: EMPLOYER,
      balance: "0",
      yield_shares: "0",
      updated_at: "2024-01-01T00:00:00Z",
    });
    vi.mocked(api.listEmployeesForEmployer).mockResolvedValue([employee]);
    vi.mocked(vault.updateEmployeeRate).mockResolvedValue(undefined);

    render(<EmployerPage />);
    await waitFor(() => screen.getByRole("button", { name: "Edit" }));
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));

    const rateInput = screen.getByDisplayValue("0.00001");
    fireEvent.change(rateInput, { target: { value: "0.0005" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() =>
      expect(vault.updateEmployeeRate).toHaveBeenCalledWith(EMPLOYER, employee.address, "5000"),
    );
  });
});
