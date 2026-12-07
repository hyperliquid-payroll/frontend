import { describe, expect, it } from "vitest";
import { Keypair, xdr } from "@stellar/stellar-sdk";
import { decodeEmployeeInfo } from "../payrollVault";
import { addressToScVal, i128ToScVal } from "../scval";

/**
 * Builds the ScVal map an Employee #[contracttype] struct actually
 * decodes to (contracts/payroll_vault/src/types.rs) - a map keyed by
 * field name as a Symbol, same shape soroban-sdk itself produces.
 */
function employeeScVal(employer: string, ratePerSecond: string, lastClaimTime: number): xdr.ScVal {
  const entry = (key: string, val: xdr.ScVal) =>
    new xdr.ScMapEntry({ key: xdr.ScVal.scvSymbol(key), val });

  return xdr.ScVal.scvMap([
    entry("employer", addressToScVal(employer)),
    entry("last_claim_time", xdr.ScVal.scvU64(xdr.Uint64.fromString(lastClaimTime.toString()))),
    entry("rate_per_second", i128ToScVal(ratePerSecond)),
  ]);
}

describe("decodeEmployeeInfo", () => {
  it("decodes a well-formed Employee map", () => {
    const employer = Keypair.random().publicKey();
    const scVal = employeeScVal(employer, "1000", 1_700_000_000);

    const info = decodeEmployeeInfo(scVal);
    expect(info.employer).toBe(employer);
    expect(info.ratePerSecond).toBe("1000");
    expect(info.lastClaimTime).toBe(1_700_000_000);
  });

  it("is order-independent (map entries aren't guaranteed in struct field order)", () => {
    const employer = Keypair.random().publicKey();
    const entry = (key: string, val: xdr.ScVal) =>
      new xdr.ScMapEntry({ key: xdr.ScVal.scvSymbol(key), val });
    // Deliberately reversed from declaration order.
    const scVal = xdr.ScVal.scvMap([
      entry("rate_per_second", i128ToScVal("50")),
      entry("last_claim_time", xdr.ScVal.scvU64(xdr.Uint64.fromString("42"))),
      entry("employer", addressToScVal(employer)),
    ]);

    const info = decodeEmployeeInfo(scVal);
    expect(info.ratePerSecond).toBe("50");
    expect(info.lastClaimTime).toBe(42);
  });

  it("throws on a value that isn't a map at all", () => {
    expect(() => decodeEmployeeInfo(i128ToScVal(0))).toThrow();
  });

  it("throws when a required field is missing", () => {
    const entry = (key: string, val: xdr.ScVal) =>
      new xdr.ScMapEntry({ key: xdr.ScVal.scvSymbol(key), val });
    const incomplete = xdr.ScVal.scvMap([entry("employer", addressToScVal(Keypair.random().publicKey()))]);
    expect(() => decodeEmployeeInfo(incomplete)).toThrow();
  });
});
