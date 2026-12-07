import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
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
});
