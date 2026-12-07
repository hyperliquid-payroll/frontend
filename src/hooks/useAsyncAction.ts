"use client";

import { useCallback, useState } from "react";

/**
 * Wraps an async handler (a contract call, an API request) with
 * pending/error state, so dashboard pages don't each reimplement the
 * same try/catch/setState boilerplate around every button.
 */
export function useAsyncAction<Args extends unknown[]>(fn: (...args: Args) => Promise<void>) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(
    async (...args: Args) => {
      setPending(true);
      setError(null);
      try {
        await fn(...args);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setPending(false);
      }
    },
    [fn],
  );

  return { run, pending, error, clearError: () => setError(null) };
}
