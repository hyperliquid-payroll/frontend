/** Centralized env config. All NEXT_PUBLIC_* since this is read client-side (wallet signing happens in-browser). */
export const config = {
  sorobanRpcUrl:
    process.env.NEXT_PUBLIC_SOROBAN_RPC_URL ?? "https://soroban-testnet.stellar.org",
  networkPassphrase:
    process.env.NEXT_PUBLIC_NETWORK_PASSPHRASE ?? "Test SDF Network ; September 2015",
  vaultContractId: process.env.NEXT_PUBLIC_PAYROLL_VAULT_CONTRACT_ID ?? "",
  usdcTokenContractId: process.env.NEXT_PUBLIC_USDC_TOKEN_CONTRACT_ID ?? "",
  backendUrl: process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8080",
};
