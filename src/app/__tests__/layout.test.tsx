import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import RootLayout from "../layout";

vi.mock("@/lib/api", () => ({
  getStatus: vi.fn().mockResolvedValue({ last_indexed_ledger: null, last_event_indexed_at: null }),
}));

describe("RootLayout", () => {
  it("renders nav links to every page and the children inside main", async () => {
    // Rendering a root <html>/<body> layout under RTL's own container
    // nests it inside jsdom's existing document.body, which is invalid
    // DOM nesting React warns about via console.error - harmless here
    // since we only care that the right content renders, not real DOM
    // validity (Next.js itself owns the real <html>/<body> at runtime).
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <RootLayout>
        <p>page content</p>
      </RootLayout>,
    );

    const nav = screen.getByRole("navigation");
    for (const [name, href] of [
      ["Employer", "/employer"],
      ["Employee", "/employee"],
      ["Admin", "/admin"],
      ["Directory", "/directory"],
      ["Events", "/events"],
    ]) {
      expect(screen.getByRole("link", { name })).toHaveAttribute("href", href);
    }
    expect(nav).toBeInTheDocument();
    expect(screen.getByText("page content")).toBeInTheDocument();

    // Let IndexerStatus's getStatus().then() settle before the test
    // function returns, so its state update doesn't land outside act().
    await waitFor(() => expect(screen.getByText(/indexer starting/i)).toBeInTheDocument());

    consoleError.mockRestore();
  });
});
