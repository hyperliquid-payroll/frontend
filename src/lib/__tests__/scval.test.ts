import { describe, expect, it } from "vitest";
import { Keypair, nativeToScVal, xdr } from "@stellar/stellar-sdk";
import {
  addressToScVal,
  i128ToScVal,
  scValToAddress,
  scValToAddressList,
  scValToBool,
  scValToI128String,
} from "../scval";

describe("i128 round trip", () => {
  it("round-trips a small positive value", () => {
    const scVal = i128ToScVal(1_000);
    expect(scValToI128String(scVal)).toBe("1000");
  });

  it("round-trips zero", () => {
    expect(scValToI128String(i128ToScVal(0))).toBe("0");
  });

  it("round-trips a negative value", () => {
    expect(scValToI128String(i128ToScVal(-500))).toBe("-500");
  });

  it("round-trips a value too large for a JS number (> 2^53)", () => {
    const huge = "123456789012345678901234567890";
    expect(scValToI128String(i128ToScVal(huge))).toBe(huge);
  });

  it("accepts a bigint directly", () => {
    expect(scValToI128String(i128ToScVal(42n))).toBe("42");
  });
});

describe("address round trip", () => {
  it("round-trips a classic (G...) account address", () => {
    const address = Keypair.random().publicKey();
    const scVal = addressToScVal(address);
    expect(scValToAddress(scVal)).toBe(address);
  });
});

describe("bool", () => {
  it("decodes true and false", () => {
    expect(scValToBool(nativeToScVal(true, { type: "bool" }))).toBe(true);
    expect(scValToBool(nativeToScVal(false, { type: "bool" }))).toBe(false);
  });
});

describe("scValToAddressList", () => {
  it("decodes a Vec<Address> into a plain string array", () => {
    const a = Keypair.random().publicKey();
    const b = Keypair.random().publicKey();
    const vec = xdr.ScVal.scvVec([addressToScVal(a), addressToScVal(b)]);
    expect(scValToAddressList(vec)).toEqual([a, b]);
  });

  it("decodes an empty Vec to an empty array", () => {
    const vec = xdr.ScVal.scvVec([]);
    expect(scValToAddressList(vec)).toEqual([]);
  });
});
