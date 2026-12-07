import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { WalletProvider } from "@/context/WalletContext";
import AdminPage from "../page";

describe("AdminPage", () => {
  it("shows a connect prompt when no wallet is connected", () => {
    render(
      <WalletProvider>
        <AdminPage />
      </WalletProvider>,
    );
    expect(screen.getByRole("heading", { name: "Admin panel" })).toBeInTheDocument();
    expect(screen.getByText(/connect your wallet/i)).toBeInTheDocument();
  });
});
