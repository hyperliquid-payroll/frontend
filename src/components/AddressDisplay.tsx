export function shortenAddress(address: string, lead = 4, trail = 4): string {
  if (address.length <= lead + trail + 3) return address;
  return `${address.slice(0, lead)}…${address.slice(-trail)}`;
}

export function AddressDisplay({ address }: { address: string }) {
  return (
    <code className="address" title={address}>
      {shortenAddress(address)}
    </code>
  );
}
