import { afterEach, describe, expect, it, vi } from "vitest";

const ENV_KEYS = [
  "NEXT_PUBLIC_SOROBAN_RPC_URL",
  "NEXT_PUBLIC_NETWORK_PASSPHRASE",
  "NEXT_PUBLIC_PAYROLL_VAULT_CONTRACT_ID",
  "NEXT_PUBLIC_USDC_TOKEN_CONTRACT_ID",
  "NEXT_PUBLIC_BACKEND_URL",
] as const;

const originalEnv: Record<string, string | undefined> = {};
for (const key of ENV_KEYS) originalEnv[key] = process.env[key];

afterEach(() => {
  for (const key of ENV_KEYS) {
    if (originalEnv[key] === undefined) delete process.env[key];
    else process.env[key] = originalEnv[key];
  }
  vi.resetModules();
});

describe("config", () => {
  it("falls back to defaults when env vars are unset", async () => {
    for (const key of ENV_KEYS) delete process.env[key];
    vi.resetModules();

    const { config } = await import("../config");
    expect(config.sorobanRpcUrl).toBe("https://soroban-testnet.stellar.org");
    expect(config.networkPassphrase).toBe("Test SDF Network ; September 2015");
    expect(config.vaultContractId).toBe("");
    expect(config.backendUrl).toBe("http://localhost:8080");
  });

  it("reads values from env vars when set", async () => {
    process.env.NEXT_PUBLIC_SOROBAN_RPC_URL = "https://custom-rpc.example";
    process.env.NEXT_PUBLIC_PAYROLL_VAULT_CONTRACT_ID = "CCUSTOMVAULT";
    process.env.NEXT_PUBLIC_BACKEND_URL = "https://api.example.com";
    vi.resetModules();

    const { config } = await import("../config");
    expect(config.sorobanRpcUrl).toBe("https://custom-rpc.example");
    expect(config.vaultContractId).toBe("CCUSTOMVAULT");
    expect(config.backendUrl).toBe("https://api.example.com");
  });
});
