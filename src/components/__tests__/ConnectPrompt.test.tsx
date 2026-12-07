import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ConnectPrompt } from "../ConnectPrompt";

describe("ConnectPrompt", () => {
  it("renders the given title and message", () => {
    render(<ConnectPrompt title="Employer dashboard" message="Connect your wallet." />);
    expect(screen.getByRole("heading", { name: "Employer dashboard" })).toBeInTheDocument();
    expect(screen.getByText("Connect your wallet.")).toBeInTheDocument();
  });
});
