import { describe, expect, it, vi } from "vitest";

vi.mock("@stellar/freighter-api", () => ({
  isConnected: vi.fn(),
  isAllowed: vi.fn(),
  setAllowed: vi.fn(),
  getPublicKey: vi.fn(),
  signTransaction: vi.fn(),
}));

import { rpc } from "@stellar/stellar-sdk";
import * as freighter from "@stellar/freighter-api";
import { connectWallet, getServer, signTransaction, WalletAccessDeniedError, WalletNotFoundError } from "../stellar";

describe("connectWallet", () => {
  it("throws WalletNotFoundError when Freighter isn't installed", async () => {
    vi.mocked(freighter.isConnected).mockResolvedValue(false);

    await expect(connectWallet()).rejects.toBeInstanceOf(WalletNotFoundError);
  });

  it("requests access and succeeds when the origin isn't yet allowed", async () => {
    vi.mocked(freighter.isConnected).mockResolvedValue(true);
    vi.mocked(freighter.isAllowed).mockResolvedValue(false);
    vi.mocked(freighter.setAllowed).mockResolvedValue(true);
    vi.mocked(freighter.getPublicKey).mockResolvedValue("GADDRESS1234567890ABCDEFGHIJKLMNOPQRSTUV");

    const address = await connectWallet();

    expect(freighter.setAllowed).toHaveBeenCalled();
    expect(address).toBe("GADDRESS1234567890ABCDEFGHIJKLMNOPQRSTUV");
  });

  it("throws WalletAccessDeniedError when the user rejects the access request", async () => {
    vi.mocked(freighter.isConnected).mockResolvedValue(true);
    vi.mocked(freighter.isAllowed).mockResolvedValue(false);
    vi.mocked(freighter.setAllowed).mockResolvedValue(false);

    await expect(connectWallet()).rejects.toBeInstanceOf(WalletAccessDeniedError);
  });

  it("skips the access request entirely when already allowed", async () => {
    vi.mocked(freighter.isConnected).mockResolvedValue(true);
    vi.mocked(freighter.isAllowed).mockResolvedValue(true);
    vi.mocked(freighter.getPublicKey).mockResolvedValue("GEXISTING1234567890ABCDEFGHIJKLMNOPQRSTUV");

    const address = await connectWallet();

    expect(freighter.setAllowed).not.toHaveBeenCalled();
    expect(address).toBe("GEXISTING1234567890ABCDEFGHIJKLMNOPQRSTUV");
  });
});

describe("getServer", () => {
  it("builds an rpc.Server pointed at the configured Soroban RPC URL", () => {
    expect(getServer()).toBeInstanceOf(rpc.Server);
  });
});

describe("signTransaction", () => {
  it("delegates to Freighter with the configured network passphrase", async () => {
    vi.mocked(freighter.signTransaction).mockResolvedValue("signed-xdr");

    const result = await signTransaction("unsigned-xdr");

    expect(result).toBe("signed-xdr");
    expect(freighter.signTransaction).toHaveBeenCalledWith(
      "unsigned-xdr",
      expect.objectContaining({ networkPassphrase: expect.any(String) }),
    );
  });
});
