import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import EmployeePage from "../page";

const EMPLOYEE = "GEMPLOYEE1234567890ABCDEFGHIJKLMNOPQRSTUV";
const EMPLOYER = "GEMPLOYER1234567890ABCDEFGHIJKLMNOPQRSTUV";

vi.mock("@/context/WalletContext", () => ({
  useWallet: () => ({ address: EMPLOYEE, connecting: false, error: null, connect: vi.fn(), disconnect: vi.fn() }),
}));

vi.mock("@/lib/api", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api")>("@/lib/api");
  return {
    ...actual,
    getEmployee: vi.fn(),
    listWithdrawalsForEmployee: vi.fn(),
    createWithdrawal: vi.fn(),
    getWithdrawal: vi.fn(),
  };
});

vi.mock("@/lib/payrollVault", () => ({
  claim: vi.fn(),
}));

import * as api from "@/lib/api";
import * as vault from "@/lib/payrollVault";

function activeEmployee(overrides: Partial<api.EmployeeView> = {}): api.EmployeeView {
  return {
    address: EMPLOYEE,
    employer: EMPLOYER,
    rate_per_second: "100",
    last_claim_time: 1_700_000_000,
    active: true,
    updated_at: "2024-01-01T00:00:00Z",
    estimated_claimable: "5000000",
    ...overrides,
  };
}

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

  it("calls claim with the connected address when the Claim button is clicked", async () => {
    vi.mocked(api.getEmployee).mockResolvedValue(activeEmployee());
    vi.mocked(api.listWithdrawalsForEmployee).mockResolvedValue([]);
    vi.mocked(vault.claim).mockResolvedValue("500");

    render(<EmployeePage />);
    await waitFor(() => screen.getByRole("button", { name: /claim/i }));

    fireEvent.click(screen.getByRole("button", { name: /claim/i }));

    await waitFor(() => expect(vault.claim).toHaveBeenCalledWith(EMPLOYEE));
  });

  it("surfaces a rejected claim's error message instead of silently failing", async () => {
    vi.mocked(api.getEmployee).mockResolvedValue(activeEmployee());
    vi.mocked(api.listWithdrawalsForEmployee).mockResolvedValue([]);
    vi.mocked(vault.claim).mockRejectedValue(new Error("user rejected the transaction"));

    render(<EmployeePage />);
    await waitFor(() => screen.getByRole("button", { name: /claim/i }));

    fireEvent.click(screen.getByRole("button", { name: /claim/i }));

    await waitFor(() =>
      expect(screen.getByText("user rejected the transaction")).toBeInTheDocument(),
    );
  });

  it("calls createWithdrawal with the parsed stroop amount when Start withdrawal is clicked", async () => {
    vi.mocked(api.getEmployee).mockResolvedValue(activeEmployee());
    vi.mocked(api.listWithdrawalsForEmployee).mockResolvedValue([]);
    vi.mocked(api.createWithdrawal).mockResolvedValue({
      id: "wd-1",
      employee: EMPLOYEE,
      amount: "10000000",
      status: "anchor_pending",
      anchor_transaction_id: null,
      interactive_url: null,
      created_at: "2024-01-01T00:00:00Z",
      updated_at: "2024-01-01T00:00:00Z",
    });

    render(<EmployeePage />);
    await waitFor(() => screen.getByPlaceholderText("0.00"));

    fireEvent.change(screen.getByPlaceholderText("0.00"), { target: { value: "1" } });
    fireEvent.click(screen.getByRole("button", { name: /start withdrawal/i }));

    await waitFor(() =>
      expect(api.createWithdrawal).toHaveBeenCalledWith({
        employee: EMPLOYEE,
        amount: "10000000",
        assetCode: "USDC",
      }),
    );
  });

  it("opens the anchor's interactive_url in a new tab once the withdrawal is created", async () => {
    vi.mocked(api.getEmployee).mockResolvedValue(activeEmployee());
    vi.mocked(api.listWithdrawalsForEmployee).mockResolvedValue([]);
    vi.mocked(api.createWithdrawal).mockResolvedValue({
      id: "wd-1",
      employee: EMPLOYEE,
      amount: "10000000",
      status: "anchor_pending",
      anchor_transaction_id: "anchor-tx-1",
      interactive_url: "https://anchor.example/interactive?token=abc",
      created_at: "2024-01-01T00:00:00Z",
      updated_at: "2024-01-01T00:00:00Z",
    });
    const windowOpen = vi.spyOn(window, "open").mockImplementation(() => null);

    render(<EmployeePage />);
    await waitFor(() => screen.getByPlaceholderText("0.00"));

    fireEvent.change(screen.getByPlaceholderText("0.00"), { target: { value: "1" } });
    fireEvent.click(screen.getByRole("button", { name: /start withdrawal/i }));

    await waitFor(() =>
      expect(windowOpen).toHaveBeenCalledWith(
        "https://anchor.example/interactive?token=abc",
        "_blank",
        "noopener,noreferrer",
      ),
    );

    windowOpen.mockRestore();
  });

  it("links to the anchor's interactive_url from the withdrawal history when still pending", async () => {
    vi.mocked(api.getEmployee).mockResolvedValue(activeEmployee());
    vi.mocked(api.listWithdrawalsForEmployee).mockResolvedValue([
      {
        id: "wd-1",
        employee: EMPLOYEE,
        amount: "10000000",
        status: "anchor_pending",
        anchor_transaction_id: "anchor-tx-1",
        interactive_url: "https://anchor.example/interactive?token=abc",
        created_at: "2024-01-01T00:00:00Z",
        updated_at: "2024-01-01T00:00:00Z",
      },
    ]);

    render(<EmployeePage />);

    await waitFor(() =>
      expect(screen.getByRole("link", { name: /continue/i })).toHaveAttribute(
        "href",
        "https://anchor.example/interactive?token=abc",
      ),
    );
  });

  it("calls getWithdrawal with refresh=true when Refresh is clicked on a pending withdrawal", async () => {
    vi.mocked(api.getEmployee).mockResolvedValue(activeEmployee());
    vi.mocked(api.listWithdrawalsForEmployee).mockResolvedValue([
      {
        id: "wd-1",
        employee: EMPLOYEE,
        amount: "10000000",
        status: "anchor_pending",
        anchor_transaction_id: "anchor-tx-1",
        interactive_url: null,
        created_at: "2024-01-01T00:00:00Z",
        updated_at: "2024-01-01T00:00:00Z",
      },
    ]);
    vi.mocked(api.getWithdrawal).mockResolvedValue({
      id: "wd-1",
      employee: EMPLOYEE,
      amount: "10000000",
      status: "anchor_completed",
      anchor_transaction_id: "anchor-tx-1",
      interactive_url: null,
      created_at: "2024-01-01T00:00:00Z",
      updated_at: "2024-01-01T00:00:01Z",
    });

    render(<EmployeePage />);
    await waitFor(() => screen.getByRole("button", { name: /refresh/i }));

    fireEvent.click(screen.getByRole("button", { name: /refresh/i }));

    await waitFor(() => expect(api.getWithdrawal).toHaveBeenCalledWith("wd-1", true));
    // Refreshed the whole page's data afterward, not just the one call.
    expect(api.listWithdrawalsForEmployee).toHaveBeenCalledTimes(2);
  });
});
