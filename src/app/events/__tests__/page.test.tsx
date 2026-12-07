import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import EventsPage from "../page";

vi.mock("@/lib/api", () => ({
  listEvents: vi.fn(),
}));

import * as api from "@/lib/api";

describe("EventsPage", () => {
  it("shows a placeholder message when no events are indexed", async () => {
    vi.mocked(api.listEvents).mockResolvedValue({ events: [], total: 0 });

    render(<EventsPage />);

    await waitFor(() => expect(screen.getByText(/no events indexed yet/i)).toBeInTheDocument());
  });

  it("renders a friendly label for a known event type", async () => {
    vi.mocked(api.listEvents).mockResolvedValue({
      events: [
        {
          id: 1,
          ledger: 100,
          ledger_closed_at: "2024-01-01T00:00:00Z",
          tx_hash: "deadbeefdeadbeef",
          event_type: "deposit",
          topics_json: "[]",
          data_json: "1000",
          indexed_at: "2024-01-01T00:00:01Z",
        },
      ],
      total: 1,
    });

    render(<EventsPage />);

    await waitFor(() => expect(screen.getByText("Deposit")).toBeInTheDocument());
  });

  it("falls back to the raw event_type for an unrecognized event", async () => {
    vi.mocked(api.listEvents).mockResolvedValue({
      events: [
        {
          id: 1,
          ledger: 100,
          ledger_closed_at: "2024-01-01T00:00:00Z",
          tx_hash: "deadbeefdeadbeef",
          event_type: "some_future_event",
          topics_json: "[]",
          data_json: "{}",
          indexed_at: "2024-01-01T00:00:01Z",
        },
      ],
      total: 1,
    });

    render(<EventsPage />);

    await waitFor(() => expect(screen.getByText("some_future_event")).toBeInTheDocument());
  });

  it("refetches at the next page offset when Next is clicked", async () => {
    vi.mocked(api.listEvents).mockResolvedValue({
      events: [
        {
          id: 1,
          ledger: 100,
          ledger_closed_at: "2024-01-01T00:00:00Z",
          tx_hash: "deadbeefdeadbeef",
          event_type: "deposit",
          topics_json: "[]",
          data_json: "1000",
          indexed_at: "2024-01-01T00:00:01Z",
        },
      ],
      total: 100,
    });

    render(<EventsPage />);
    await waitFor(() => expect(api.listEvents).toHaveBeenCalledWith(50, 0));

    fireEvent.click(screen.getByRole("button", { name: /next/i }));
    await waitFor(() => expect(api.listEvents).toHaveBeenCalledWith(50, 50));
  });

  it("surfaces a load error", async () => {
    vi.mocked(api.listEvents).mockRejectedValue(new Error("backend unreachable"));

    render(<EventsPage />);

    await waitFor(() => expect(screen.getByText("backend unreachable")).toBeInTheDocument());
  });
});
