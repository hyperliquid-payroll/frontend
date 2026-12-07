import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import Home from "../page";

describe("Home", () => {
  it("links to both the employer and employee dashboards", () => {
    render(<Home />);

    expect(screen.getByRole("link", { name: /open employer dashboard/i })).toHaveAttribute(
      "href",
      "/employer",
    );
    expect(screen.getByRole("link", { name: /open employee dashboard/i })).toHaveAttribute(
      "href",
      "/employee",
    );
  });
});
