// Thin wrapper around Freighter wallet connect + Soroban RPC calls.
// Placeholder: wire up real contract invocations against payroll_vault.
import { isConnected, getAddress, signTransaction } from "@stellar/freighter-api";
import { rpc } from "@stellar/stellar-sdk";

export const SOROBAN_RPC_URL =
  process.env.NEXT_PUBLIC_SOROBAN_RPC_URL ?? "https://soroban-testnet.stellar.org";

export async function connectWallet() {
  const connected = await isConnected();
  if (!connected) throw new Error("Freighter wallet not detected");
  return getAddress();
}

export function getServer() {
  return new rpc.Server(SOROBAN_RPC_URL);
}

export async function signAndSubmit(xdr: string) {
  const signed = await signTransaction(xdr);
  // TODO: submit `signed` via the Soroban RPC server and poll for the result.
  return signed;
}
