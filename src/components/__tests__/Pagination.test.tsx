import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Pagination } from "../Pagination";

describe("Pagination", () => {
  it("shows the current range and total", () => {
    render(<Pagination offset={0} limit={10} total={25} onOffsetChange={vi.fn()} />);
    expect(screen.getByText("1–10 of 25")).toBeInTheDocument();
  });

  it("caps the displayed end at the total on the last page", () => {
    render(<Pagination offset={20} limit={10} total={25} onOffsetChange={vi.fn()} />);
    expect(screen.getByText("21–25 of 25")).toBeInTheDocument();
  });

  it("shows 0-0 of 0 when there are no results", () => {
    render(<Pagination offset={0} limit={10} total={0} onOffsetChange={vi.fn()} />);
    expect(screen.getByText("0–0 of 0")).toBeInTheDocument();
  });

  it("disables Previous on the first page and Next on the last page", () => {
    render(<Pagination offset={20} limit={10} total={25} onOffsetChange={vi.fn()} />);
    expect(screen.getByRole("button", { name: /previous/i })).not.toBeDisabled();
    expect(screen.getByRole("button", { name: /next/i })).toBeDisabled();
  });

  it("disables Previous when offset is 0", () => {
    render(<Pagination offset={0} limit={10} total={25} onOffsetChange={vi.fn()} />);
    expect(screen.getByRole("button", { name: /previous/i })).toBeDisabled();
  });

  it("calls onOffsetChange with the next/previous offset", () => {
    const onOffsetChange = vi.fn();
    render(<Pagination offset={10} limit={10} total={25} onOffsetChange={onOffsetChange} />);

    fireEvent.click(screen.getByRole("button", { name: /next/i }));
    expect(onOffsetChange).toHaveBeenLastCalledWith(20);

    fireEvent.click(screen.getByRole("button", { name: /previous/i }));
    expect(onOffsetChange).toHaveBeenLastCalledWith(0);
  });

  it("never goes negative when stepping back from a partial first page", () => {
    const onOffsetChange = vi.fn();
    render(<Pagination offset={5} limit={10} total={25} onOffsetChange={onOffsetChange} />);
    fireEvent.click(screen.getByRole("button", { name: /previous/i }));
    expect(onOffsetChange).toHaveBeenCalledWith(0);
  });
});
