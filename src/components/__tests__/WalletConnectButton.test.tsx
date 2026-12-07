import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { WalletProvider } from "@/context/WalletContext";
import { WalletConnectButton } from "../WalletConnectButton";

vi.mock("@/lib/stellar", () => ({
  connectWallet: vi.fn(),
}));

import { connectWallet } from "@/lib/stellar";

function renderButton() {
  return render(
    <WalletProvider>
      <WalletConnectButton />
    </WalletProvider>,
  );
}

describe("WalletConnectButton", () => {
  it("shows a connect button when disconnected", () => {
    renderButton();
    expect(screen.getByRole("button", { name: /connect freighter/i })).toBeInTheDocument();
  });

  it("shows the connected address and a disconnect button after connecting", async () => {
    vi.mocked(connectWallet).mockResolvedValue("GABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890");
    renderButton();

    fireEvent.click(screen.getByRole("button", { name: /connect freighter/i }));

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /disconnect/i })).toBeInTheDocument();
    });
    expect(screen.getByTitle("GABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890")).toBeInTheDocument();
  });

  it("shows an error message when connecting fails", async () => {
    vi.mocked(connectWallet).mockRejectedValue(new Error("Freighter wallet extension not detected"));
    renderButton();

    fireEvent.click(screen.getByRole("button", { name: /connect freighter/i }));

    await waitFor(() => {
      expect(screen.getByText(/Freighter wallet extension not detected/)).toBeInTheDocument();
    });
  });

  it("returns to the connect button after disconnecting", async () => {
    vi.mocked(connectWallet).mockResolvedValue("GABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890");
    renderButton();

    fireEvent.click(screen.getByRole("button", { name: /connect freighter/i }));
    await waitFor(() => screen.getByRole("button", { name: /disconnect/i }));

    fireEvent.click(screen.getByRole("button", { name: /disconnect/i }));
    expect(screen.getByRole("button", { name: /connect freighter/i })).toBeInTheDocument();
  });
});
