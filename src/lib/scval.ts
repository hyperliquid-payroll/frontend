// Converts between plain JS values and Soroban ScVals for the specific
// shapes payroll_vault's contract methods actually take/return (see
// contracts/payroll_vault/src/lib.rs): addresses, i128 amounts, and the
// Result<T, Error> that every state-changing method returns.
import { Address, nativeToScVal, scValToNative, xdr } from "@stellar/stellar-sdk";

export function addressToScVal(address: string): xdr.ScVal {
  return Address.fromString(address).toScVal();
}

export function i128ToScVal(value: bigint | string | number): xdr.ScVal {
  return nativeToScVal(BigInt(value), { type: "i128" });
}

/** Reads an i128 ScVal back out as a decimal string (never a JS number - see src/lib/format.ts). */
export function scValToI128String(val: xdr.ScVal): string {
  const native = scValToNative(val);
  return native.toString();
}

export function scValToAddress(val: xdr.ScVal): string {
  return Address.fromScVal(val).toString();
}

export function scValToBool(val: xdr.ScVal): boolean {
  return scValToNative(val) as boolean;
}

export function scValToAddressList(val: xdr.ScVal): string[] {
  const vec = val.vec() ?? [];
  return vec.map(scValToAddress);
}
