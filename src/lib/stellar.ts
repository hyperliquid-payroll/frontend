// Thin wrapper around Freighter wallet connect + Soroban RPC access.
import {
  getPublicKey,
  isAllowed,
  isConnected,
  setAllowed,
  signTransaction as freighterSignTransaction,
} from "@stellar/freighter-api";
import { rpc } from "@stellar/stellar-sdk";

import { config } from "./config";

export class WalletNotFoundError extends Error {
  constructor() {
    super("Freighter wallet extension not detected");
    this.name = "WalletNotFoundError";
  }
}

export class WalletAccessDeniedError extends Error {
  constructor() {
    super("Freighter access was denied");
    this.name = "WalletAccessDeniedError";
  }
}

/** Connects to Freighter, requesting access if this origin isn't already allowed, and returns the connected public key (G...). */
export async function connectWallet(): Promise<string> {
  const connected = await isConnected();
  if (!connected) throw new WalletNotFoundError();

  const allowed = await isAllowed();
  if (!allowed) {
    const granted = await setAllowed();
    if (!granted) throw new WalletAccessDeniedError();
  }

  return getPublicKey();
}

export function getServer(): rpc.Server {
  return new rpc.Server(config.sorobanRpcUrl);
}

/** Signs `xdr` with Freighter, using this app's configured network passphrase. */
export async function signTransaction(xdr: string): Promise<string> {
  return freighterSignTransaction(xdr, {
    networkPassphrase: config.networkPassphrase,
  });
}
