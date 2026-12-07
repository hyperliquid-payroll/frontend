import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { WalletProvider } from "@/context/WalletContext";
import EmployerPage from "../page";

describe("EmployerPage", () => {
  it("shows a connect prompt when no wallet is connected", () => {
    render(
      <WalletProvider>
        <EmployerPage />
      </WalletProvider>,
    );
    expect(screen.getByRole("heading", { name: "Employer dashboard" })).toBeInTheDocument();
    expect(screen.getByText(/connect your wallet/i)).toBeInTheDocument();
  });
});
