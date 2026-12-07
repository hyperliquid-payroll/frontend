import { describe, expect, it, vi } from "vitest";
import { rpc } from "@stellar/stellar-sdk";
import { ContractCallError, pollTransaction } from "../contract";

function fakeServer(responses: Array<{ status: rpc.Api.GetTransactionStatus }>) {
  let call = 0;
  return {
    getTransaction: vi.fn(async () => {
      const response = responses[Math.min(call, responses.length - 1)];
      call++;
      return response;
    }),
  } as unknown as rpc.Server;
}

describe("pollTransaction", () => {
  it("returns immediately on the first SUCCESS response", async () => {
    const server = fakeServer([{ status: rpc.Api.GetTransactionStatus.SUCCESS }]);
    const result = await pollTransaction(server, "hash1", { intervalMs: 0 });
    expect(result.status).toBe(rpc.Api.GetTransactionStatus.SUCCESS);
    expect((server.getTransaction as ReturnType<typeof vi.fn>)).toHaveBeenCalledTimes(1);
  });

  it("retries while NOT_FOUND, then returns on SUCCESS", async () => {
    const server = fakeServer([
      { status: rpc.Api.GetTransactionStatus.NOT_FOUND },
      { status: rpc.Api.GetTransactionStatus.NOT_FOUND },
      { status: rpc.Api.GetTransactionStatus.SUCCESS },
    ]);
    const result = await pollTransaction(server, "hash1", { intervalMs: 0 });
    expect(result.status).toBe(rpc.Api.GetTransactionStatus.SUCCESS);
    expect((server.getTransaction as ReturnType<typeof vi.fn>)).toHaveBeenCalledTimes(3);
  });

  it("throws ContractCallError on FAILED", async () => {
    const server = fakeServer([{ status: rpc.Api.GetTransactionStatus.FAILED }]);
    await expect(pollTransaction(server, "hash1", { intervalMs: 0 })).rejects.toThrow(
      ContractCallError,
    );
  });

  it("throws after exhausting maxAttempts on persistent NOT_FOUND", async () => {
    const server = fakeServer([{ status: rpc.Api.GetTransactionStatus.NOT_FOUND }]);
    await expect(
      pollTransaction(server, "hash1", { intervalMs: 0, maxAttempts: 3 }),
    ).rejects.toThrow(/timed out/);
    expect((server.getTransaction as ReturnType<typeof vi.fn>)).toHaveBeenCalledTimes(3);
  });
});
