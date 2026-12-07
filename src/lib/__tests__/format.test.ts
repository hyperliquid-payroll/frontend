import { describe, expect, it } from "vitest";
import { formatAmount, parseAmount } from "../format";

describe("formatAmount", () => {
  it("formats a whole number with no fractional part", () => {
    expect(formatAmount("10000000")).toBe("1");
  });

  it("formats a fractional amount, trimming trailing zeros", () => {
    expect(formatAmount("12340000")).toBe("1.234");
  });

  it("formats zero", () => {
    expect(formatAmount("0")).toBe("0");
  });

  it("formats a negative amount", () => {
    expect(formatAmount("-5000000")).toBe("-0.5");
  });

  it("pads small fractional values correctly", () => {
    expect(formatAmount("1")).toBe("0.0000001");
  });

  it("respects a custom decimals count", () => {
    expect(formatAmount("150", 2)).toBe("1.5");
  });
});

describe("parseAmount", () => {
  it("parses a whole number", () => {
    expect(parseAmount("1")).toBe("10000000");
  });

  it("parses a fractional amount", () => {
    expect(parseAmount("1.234")).toBe("12340000");
  });

  it("parses a negative amount", () => {
    expect(parseAmount("-0.5")).toBe("-5000000");
  });

  it("rejects more decimal places than the asset supports", () => {
    expect(() => parseAmount("1.12345678")).toThrow();
  });

  it("rejects non-numeric input", () => {
    expect(() => parseAmount("abc")).toThrow();
  });

  it("round-trips through formatAmount", () => {
    const stroops = parseAmount("42.5");
    expect(formatAmount(stroops)).toBe("42.5");
  });
});
