import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import DirectoryPage from "../page";

vi.mock("@/lib/api", () => ({
  listEmployers: vi.fn(),
  listAllEmployees: vi.fn(),
}));

import * as api from "@/lib/api";

const EMPLOYER = "GEMPLOYER1234567890ABCDEFGHIJKLMNOPQRSTUV";
const EMPLOYEE = "GEMPLOYEE1234567890ABCDEFGHIJKLMNOPQRSTUV";

describe("DirectoryPage", () => {
  it("renders both sections once loaded", async () => {
    vi.mocked(api.listEmployers).mockResolvedValue({
      employers: [
        { address: EMPLOYER, balance: "10000000", yield_shares: "0", updated_at: "2024-01-01T00:00:00Z" },
      ],
      total: 1,
    });
    vi.mocked(api.listAllEmployees).mockResolvedValue({
      employees: [
        {
          address: EMPLOYEE,
          employer: EMPLOYER,
          rate_per_second: "100",
          last_claim_time: 0,
          active: true,
          updated_at: "2024-01-01T00:00:00Z",
          estimated_claimable: "0",
        },
      ],
      total: 1,
    });

    render(<DirectoryPage />);

    await waitFor(() => expect(screen.getByText("1")).toBeInTheDocument());
    expect(api.listEmployers).toHaveBeenCalledWith(20, 0);
    expect(api.listAllEmployees).toHaveBeenCalledWith(20, 0);
  });

  it("paginates employers independently via Next", async () => {
    vi.mocked(api.listEmployers).mockResolvedValue({ employers: [], total: 50 });
    vi.mocked(api.listAllEmployees).mockResolvedValue({ employees: [], total: 0 });

    render(<DirectoryPage />);

    await waitFor(() => expect(api.listEmployers).toHaveBeenCalledWith(20, 0));

    const nextButtons = screen.getAllByRole("button", { name: /next/i });
    fireEvent.click(nextButtons[0]);

    await waitFor(() => expect(api.listEmployers).toHaveBeenCalledWith(20, 20));
    // The employees section's own pagination is untouched by the employers one.
    expect(api.listAllEmployees).toHaveBeenCalledTimes(1);
  });
});
