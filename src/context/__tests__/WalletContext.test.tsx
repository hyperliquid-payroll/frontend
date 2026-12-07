import { describe, expect, it, vi } from "vitest";
import { act, render, renderHook, screen, waitFor } from "@testing-library/react";
import { useWallet, WalletProvider } from "../WalletContext";

vi.mock("@/lib/stellar", () => ({
  connectWallet: vi.fn(),
}));

import * as stellar from "@/lib/stellar";

describe("useWallet", () => {
  it("throws when used outside a WalletProvider", () => {
    // Suppress React's expected "error boundary" console noise for this case.
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => renderHook(() => useWallet())).toThrow(
      "useWallet must be used within a WalletProvider",
    );

    consoleError.mockRestore();
  });

  it("starts disconnected with no error", () => {
    const { result } = renderHook(() => useWallet(), { wrapper: WalletProvider });

    expect(result.current.address).toBeNull();
    expect(result.current.connecting).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it("sets address on a successful connect", async () => {
    vi.mocked(stellar.connectWallet).mockResolvedValue("GCONNECTED1234567890ABCDEFGHIJKLMNOPQR");
    const { result } = renderHook(() => useWallet(), { wrapper: WalletProvider });

    await act(async () => {
      await result.current.connect();
    });

    expect(result.current.address).toBe("GCONNECTED1234567890ABCDEFGHIJKLMNOPQR");
    expect(result.current.error).toBeNull();
  });

  it("sets error and clears address when connect fails", async () => {
    vi.mocked(stellar.connectWallet).mockRejectedValue(new Error("Freighter wallet extension not detected"));
    const { result } = renderHook(() => useWallet(), { wrapper: WalletProvider });

    await act(async () => {
      await result.current.connect();
    });

    expect(result.current.address).toBeNull();
    expect(result.current.error).toBe("Freighter wallet extension not detected");
  });

  it("clears address and error on disconnect", async () => {
    vi.mocked(stellar.connectWallet).mockResolvedValue("GCONNECTED1234567890ABCDEFGHIJKLMNOPQR");
    const { result } = renderHook(() => useWallet(), { wrapper: WalletProvider });

    await act(async () => {
      await result.current.connect();
    });
    expect(result.current.address).not.toBeNull();

    act(() => {
      result.current.disconnect();
    });

    expect(result.current.address).toBeNull();
    expect(result.current.error).toBeNull();
  });

  it("reflects connecting while the connect promise is in flight", async () => {
    let resolveConnect: (address: string) => void = () => {};
    vi.mocked(stellar.connectWallet).mockReturnValue(
      new Promise((resolve) => {
        resolveConnect = resolve;
      }),
    );

    function Probe() {
      const { connecting, connect } = useWallet();
      return (
        <div>
          <span>{connecting ? "connecting" : "idle"}</span>
          <button onClick={() => connect()}>connect</button>
        </div>
      );
    }

    render(
      <WalletProvider>
        <Probe />
      </WalletProvider>,
    );

    expect(screen.getByText("idle")).toBeInTheDocument();
    act(() => {
      screen.getByRole("button", { name: "connect" }).click();
    });
    await waitFor(() => expect(screen.getByText("connecting")).toBeInTheDocument());

    await act(async () => {
      resolveConnect("GDONE1234567890ABCDEFGHIJKLMNOPQRSTUVWX");
    });
    await waitFor(() => expect(screen.getByText("idle")).toBeInTheDocument());
  });
});
