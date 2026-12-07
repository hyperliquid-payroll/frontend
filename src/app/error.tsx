"use client";

import { useEffect } from "react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // eslint-disable-next-line no-console
    console.error(error);
  }, [error]);

  return (
    <div className="card">
      <h2>Something went wrong</h2>
      <p className="error-text">{error.message}</p>
      <button onClick={reset}>Try again</button>
    </div>
  );
}
