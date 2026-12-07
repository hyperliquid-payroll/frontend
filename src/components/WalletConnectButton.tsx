"use client";

import { useWallet } from "@/context/WalletContext";
import { AddressDisplay } from "./AddressDisplay";

export function WalletConnectButton() {
  const { address, connecting, error, connect, disconnect } = useWallet();

  if (address) {
    return (
      <div className="row" style={{ alignItems: "center", gap: 12 }}>
        <AddressDisplay address={address} />
        <button onClick={disconnect}>Disconnect</button>
      </div>
    );
  }

  return (
    <div>
      <button className="primary" onClick={connect} disabled={connecting}>
        {connecting ? "Connecting…" : "Connect Freighter"}
      </button>
      {error && <p className="error-text">{error}</p>}
    </div>
  );
}
