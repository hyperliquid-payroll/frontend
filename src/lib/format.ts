/**
 * Formats a raw on-chain amount (an i128, always carried as a decimal
 * string - see the backend's README for why) into a human-readable
 * decimal string, and back. All math is done with BigInt; floating
 * point can't represent amounts at this scale exactly.
 */
const DEFAULT_DECIMALS = 7; // matches classic Stellar asset precision, which USDC's SAC uses too

export function formatAmount(raw: string, decimals = DEFAULT_DECIMALS): string {
  const value = BigInt(raw);
  const negative = value < 0n;
  const abs = negative ? -value : value;

  const divisor = 10n ** BigInt(decimals);
  const whole = abs / divisor;
  const fraction = abs % divisor;

  const fractionStr = fraction.toString().padStart(decimals, "0").replace(/0+$/, "");
  const sign = negative ? "-" : "";
  return fractionStr.length > 0 ? `${sign}${whole}.${fractionStr}` : `${sign}${whole}`;
}

export function parseAmount(input: string, decimals = DEFAULT_DECIMALS): string {
  const trimmed = input.trim();
  if (!/^-?\d+(\.\d+)?$/.test(trimmed)) {
    throw new Error(`invalid amount: ${input}`);
  }

  const negative = trimmed.startsWith("-");
  const unsigned = negative ? trimmed.slice(1) : trimmed;
  const [wholePart, fractionPart = ""] = unsigned.split(".");

  if (fractionPart.length > decimals) {
    throw new Error(`amount has more than ${decimals} decimal places: ${input}`);
  }

  const paddedFraction = fractionPart.padEnd(decimals, "0");
  const combined = `${wholePart}${paddedFraction}`.replace(/^0+(?=\d)/, "");
  const value = BigInt(combined);
  return (negative ? -value : value).toString();
}
