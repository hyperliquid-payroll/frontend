import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { WalletProvider } from "@/context/WalletContext";
import EmployeePage from "../page";

describe("EmployeePage", () => {
  it("shows a connect prompt when no wallet is connected", () => {
    render(
      <WalletProvider>
        <EmployeePage />
      </WalletProvider>,
    );
    expect(screen.getByRole("heading", { name: "Employee dashboard" })).toBeInTheDocument();
    expect(screen.getByText(/connect your wallet/i)).toBeInTheDocument();
  });
});
