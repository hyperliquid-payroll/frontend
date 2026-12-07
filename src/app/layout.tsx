import type { ReactNode } from "react";

import { WalletProvider } from "@/context/WalletContext";
import { WalletConnectButton } from "@/components/WalletConnectButton";
import { IndexerStatus } from "@/components/IndexerStatus";
import "./globals.css";

export const metadata = {
  title: "Hyper-Liquid Payroll",
  description: "Autonomous Cross-Border Treasury & Yield-Streaming Protocol",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <WalletProvider>
          <nav>
            <a href="/" style={{ color: "inherit", fontWeight: 600 }}>
              Hyper-Liquid Payroll
            </a>
            <div className="links">
              <a href="/employer">Employer</a>
              <a href="/employee">Employee</a>
              <a href="/admin">Admin</a>
              <a href="/directory">Directory</a>
              <a href="/events">Events</a>
            </div>
            <div className="row" style={{ alignItems: "center", gap: 12 }}>
              <IndexerStatus />
              <WalletConnectButton />
            </div>
          </nav>
          <main>{children}</main>
        </WalletProvider>
      </body>
    </html>
  );
}
