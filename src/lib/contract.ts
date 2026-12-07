// Generic Soroban contract call plumbing: build a transaction invoking
// one method, then either simulate it (read-only, no signature) or
// prepare/sign/submit/poll it to completion (state-changing).
import { Contract, rpc, TransactionBuilder, BASE_FEE, xdr } from "@stellar/stellar-sdk";

import { config } from "./config";
import { getServer, signTransaction } from "./stellar";

export class ContractCallError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ContractCallError";
  }
}

async function buildTx(
  server: rpc.Server,
  source: string,
  contractId: string,
  method: string,
  args: xdr.ScVal[],
) {
  const account = await server.getAccount(source);
  const contract = new Contract(contractId);
  return new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: config.networkPassphrase,
  })
    .addOperation(contract.call(method, ...args))
    .setTimeout(30)
    .build();
}

/** Simulates a read-only call and returns its decoded (ScVal) result, without requiring a wallet signature. */
export async function simulateCall(
  contractId: string,
  method: string,
  args: xdr.ScVal[],
  source: string,
): Promise<xdr.ScVal> {
  const server = getServer();
  const tx = await buildTx(server, source, contractId, method, args);
  const sim = await server.simulateTransaction(tx);

  if (rpc.Api.isSimulationError(sim)) {
    throw new ContractCallError(sim.error);
  }
  if (!sim.result) {
    throw new ContractCallError(`simulating ${method} returned no result`);
  }
  return sim.result.retval;
}

export interface PollOptions {
  intervalMs?: number;
  maxAttempts?: number;
}

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function pollTransaction(
  server: rpc.Server,
  hash: string,
  { intervalMs = 1000, maxAttempts = 30 }: PollOptions = {},
): Promise<rpc.Api.GetSuccessfulTransactionResponse> {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const result = await server.getTransaction(hash);
    if (result.status === rpc.Api.GetTransactionStatus.SUCCESS) {
      return result;
    }
    if (result.status === rpc.Api.GetTransactionStatus.FAILED) {
      throw new ContractCallError(`transaction ${hash} failed`);
    }
    await sleep(intervalMs);
  }
  throw new ContractCallError(`timed out waiting for transaction ${hash} to confirm`);
}

/**
 * Builds, simulates (to assemble Soroban resource/footprint data), signs
 * via the connected wallet, submits, and polls a state-changing call
 * through to confirmation. Returns the contract's return value, if any.
 */
export async function invokeCall(
  contractId: string,
  method: string,
  args: xdr.ScVal[],
  source: string,
  pollOptions?: PollOptions,
): Promise<xdr.ScVal | undefined> {
  const server = getServer();
  const tx = await buildTx(server, source, contractId, method, args);
  const prepared = await server.prepareTransaction(tx);

  const signedXdr = await signTransaction(prepared.toXDR());
  const signedTx = TransactionBuilder.fromXDR(signedXdr, config.networkPassphrase);

  const sendResult = await server.sendTransaction(signedTx);
  if (sendResult.status === "ERROR") {
    throw new ContractCallError(
      `submitting ${method} was rejected: ${sendResult.status}`,
    );
  }

  const confirmed = await pollTransaction(server, sendResult.hash, pollOptions);
  return confirmed.returnValue;
}
