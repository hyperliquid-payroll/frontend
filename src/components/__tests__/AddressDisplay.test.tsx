import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AddressDisplay, shortenAddress } from "../AddressDisplay";

describe("shortenAddress", () => {
  it("shortens a typical G... address", () => {
    expect(shortenAddress("GABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890")).toBe("GABC…7890");
  });

  it("leaves a short string untouched", () => {
    expect(shortenAddress("GABC")).toBe("GABC");
  });
});

describe("AddressDisplay", () => {
  it("renders the shortened address with the full one as a tooltip", () => {
    const address = "GABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890";
    render(<AddressDisplay address={address} />);

    const el = screen.getByTitle(address);
    expect(el).toHaveTextContent("GABC…7890");
  });

  it("copies the full address to the clipboard and shows feedback", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });

    const address = "GABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890";
    render(<AddressDisplay address={address} />);

    fireEvent.click(screen.getByRole("button"));

    expect(writeText).toHaveBeenCalledWith(address);
    await waitFor(() => expect(screen.getByText("copied")).toBeInTheDocument());
  });

  it("doesn't crash if clipboard access is denied", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("denied"));
    Object.assign(navigator, { clipboard: { writeText } });

    const address = "GABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890";
    render(<AddressDisplay address={address} />);

    fireEvent.click(screen.getByRole("button"));
    await waitFor(() => expect(writeText).toHaveBeenCalled());
    expect(screen.queryByText("copied")).not.toBeInTheDocument();
  });
});
