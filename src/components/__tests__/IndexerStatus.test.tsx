import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { IndexerStatus } from "../IndexerStatus";

vi.mock("@/lib/api", () => ({
  getStatus: vi.fn(),
}));

import { getStatus } from "@/lib/api";

describe("IndexerStatus", () => {
  it("shows a starting indicator before any cursor is set", async () => {
    vi.mocked(getStatus).mockResolvedValue({
      last_indexed_ledger: null,
      last_event_indexed_at: null,
    });
    render(<IndexerStatus />);
    await waitFor(() => expect(screen.getByText(/indexer starting/i)).toBeInTheDocument());
  });

  it("shows the ledger number once indexed recently", async () => {
    vi.mocked(getStatus).mockResolvedValue({
      last_indexed_ledger: 500,
      last_event_indexed_at: new Date().toISOString(),
    });
    render(<IndexerStatus />);
    await waitFor(() => expect(screen.getByText(/ledger 500/i)).toBeInTheDocument());
    expect(screen.getByText(/ledger 500/i).className).toContain("success");
  });

  it("flags stale when the last event is older than the threshold", async () => {
    vi.mocked(getStatus).mockResolvedValue({
      last_indexed_ledger: 500,
      last_event_indexed_at: new Date(Date.now() - 120_000).toISOString(),
    });
    render(<IndexerStatus />);
    await waitFor(() => expect(screen.getByText(/stale/i)).toBeInTheDocument());
    expect(screen.getByText(/stale/i).className).toContain("warning");
  });

  it("shows an unreachable badge when the request fails", async () => {
    vi.mocked(getStatus).mockRejectedValue(new Error("network error"));
    render(<IndexerStatus />);
    await waitFor(() => expect(screen.getByText(/backend unreachable/i)).toBeInTheDocument());
  });
});
