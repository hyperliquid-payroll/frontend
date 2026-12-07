"use client";

import { useState } from "react";

export function shortenAddress(address: string, lead = 4, trail = 4): string {
  if (address.length <= lead + trail + 3) return address;
  return `${address.slice(0, lead)}…${address.slice(-trail)}`;
}

export function AddressDisplay({ address }: { address: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard access can be denied (permissions, non-secure context);
      // the title attribute still shows the full address to copy by hand.
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={address}
      aria-label={copied ? "Copied" : `Copy address ${address}`}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        padding: "2px 6px",
        background: "transparent",
        border: "none",
      }}
    >
      <code className="address">{shortenAddress(address)}</code>
      {copied && <span className="muted">copied</span>}
    </button>
  );
}
