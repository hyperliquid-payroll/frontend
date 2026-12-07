import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import ErrorPage from "../error";

describe("ErrorPage", () => {
  it("shows the error message and logs it", () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const error = Object.assign(new Error("something broke"), { digest: "abc123" });

    render(<ErrorPage error={error} reset={vi.fn()} />);

    expect(screen.getByText("something broke")).toBeInTheDocument();
    expect(consoleError).toHaveBeenCalledWith(error);

    consoleError.mockRestore();
  });

  it("calls reset when Try again is clicked", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const reset = vi.fn();

    render(<ErrorPage error={new Error("oops")} reset={reset} />);
    fireEvent.click(screen.getByRole("button", { name: /try again/i }));

    expect(reset).toHaveBeenCalledOnce();

    vi.restoreAllMocks();
  });
});
