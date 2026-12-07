"use client";

import { useState } from "react";
import { parseAmount } from "@/lib/format";

interface AmountFieldProps {
  label: string;
  /** Called with the parsed stroop-amount string only once the input is valid. */
  onChange: (stroops: string | null) => void;
}

export function AmountField({ label, onChange }: AmountFieldProps) {
  const [raw, setRaw] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleChange(next: string) {
    setRaw(next);
    if (next.trim() === "") {
      setError(null);
      onChange(null);
      return;
    }
    try {
      const stroops = parseAmount(next);
      if (BigInt(stroops) <= 0n) {
        setError("Amount must be positive");
        onChange(null);
        return;
      }
      setError(null);
      onChange(stroops);
    } catch {
      setError("Enter a valid amount");
      onChange(null);
    }
  }

  return (
    <div className="field">
      <label>{label}</label>
      <input
        type="text"
        inputMode="decimal"
        placeholder="0.00"
        value={raw}
        onChange={(e) => handleChange(e.target.value)}
      />
      {error && <p className="error-text">{error}</p>}
    </div>
  );
}
