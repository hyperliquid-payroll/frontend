import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import AdminPage from "../page";

const ADMIN = "GADMIN1234567890ABCDEFGHIJKLMNOPQRSTUVWXY";

vi.mock("@/context/WalletContext", () => ({
  useWallet: () => ({ address: ADMIN, connecting: false, error: null, connect: vi.fn(), disconnect: vi.fn() }),
}));

vi.mock("@/lib/payrollVault", () => ({
  admin: vi.fn(),
  isPaused: vi.fn(),
  feeBps: vi.fn(),
  feesAccrued: vi.fn(),
  yieldPool: vi.fn(),
  setPaused: vi.fn(),
  setFeeBps: vi.fn(),
  withdrawFees: vi.fn(),
  setYieldPool: vi.fn(),
  transferAdmin: vi.fn(),
}));

import * as vault from "@/lib/payrollVault";

describe("AdminPage (connected)", () => {
  it("shows a success badge when the connected wallet is the admin", async () => {
    vi.mocked(vault.admin).mockResolvedValue(ADMIN);
    vi.mocked(vault.isPaused).mockResolvedValue(false);
    vi.mocked(vault.feeBps).mockResolvedValue("250");
    vi.mocked(vault.feesAccrued).mockResolvedValue("0");
    vi.mocked(vault.yieldPool).mockRejectedValue(new Error("not configured"));

    render(<AdminPage />);

    await waitFor(() => expect(screen.getByText("You")).toBeInTheDocument());
    expect(screen.getByText("Active")).toBeInTheDocument();
  });

  it("warns when the connected wallet is not the admin", async () => {
    vi.mocked(vault.admin).mockResolvedValue("GSOMEONEELSE1234567890ABCDEFGHIJKLMNOPQR");
    vi.mocked(vault.isPaused).mockResolvedValue(false);
    vi.mocked(vault.feeBps).mockResolvedValue("0");
    vi.mocked(vault.feesAccrued).mockResolvedValue("0");
    vi.mocked(vault.yieldPool).mockRejectedValue(new Error("not configured"));

    render(<AdminPage />);

    await waitFor(() =>
      expect(screen.getByText(/not you - actions below will be rejected/i)).toBeInTheDocument(),
    );
  });

  it("shows the paused badge when the vault is paused", async () => {
    vi.mocked(vault.admin).mockResolvedValue(ADMIN);
    vi.mocked(vault.isPaused).mockResolvedValue(true);
    vi.mocked(vault.feeBps).mockResolvedValue("0");
    vi.mocked(vault.feesAccrued).mockResolvedValue("0");
    vi.mocked(vault.yieldPool).mockRejectedValue(new Error("not configured"));

    render(<AdminPage />);

    await waitFor(() => expect(screen.getByText("Paused")).toBeInTheDocument());
    expect(screen.getByRole("button", { name: /unpause/i })).toBeInTheDocument();
  });

  it("calls setPaused(true) when Pause is clicked from the active state", async () => {
    vi.mocked(vault.admin).mockResolvedValue(ADMIN);
    vi.mocked(vault.isPaused).mockResolvedValue(false);
    vi.mocked(vault.feeBps).mockResolvedValue("0");
    vi.mocked(vault.feesAccrued).mockResolvedValue("0");
    vi.mocked(vault.yieldPool).mockRejectedValue(new Error("not configured"));
    vi.mocked(vault.setPaused).mockResolvedValue(undefined);

    render(<AdminPage />);
    await waitFor(() => screen.getByRole("button", { name: /^pause$/i }));

    fireEvent.click(screen.getByRole("button", { name: /^pause$/i }));

    await waitFor(() => expect(vault.setPaused).toHaveBeenCalledWith(ADMIN, true));
  });

  it("calls setFeeBps with the entered value when Set fee is clicked", async () => {
    vi.mocked(vault.admin).mockResolvedValue(ADMIN);
    vi.mocked(vault.isPaused).mockResolvedValue(false);
    vi.mocked(vault.feeBps).mockResolvedValue("0");
    vi.mocked(vault.feesAccrued).mockResolvedValue("0");
    vi.mocked(vault.yieldPool).mockRejectedValue(new Error("not configured"));
    vi.mocked(vault.setFeeBps).mockResolvedValue(undefined);

    render(<AdminPage />);
    await waitFor(() => screen.getByPlaceholderText("250"));

    fireEvent.change(screen.getByPlaceholderText("250"), { target: { value: "300" } });
    fireEvent.click(screen.getByRole("button", { name: /set fee/i }));

    await waitFor(() => expect(vault.setFeeBps).toHaveBeenCalledWith(ADMIN, "300"));
  });
});
