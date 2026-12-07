import type { WithdrawalStatus } from "@/lib/api";

const STYLES: Record<WithdrawalStatus, { label: string; className: string }> = {
  requested: { label: "Requested", className: "badge warning" },
  anchor_pending: { label: "Pending", className: "badge warning" },
  anchor_completed: { label: "Completed", className: "badge success" },
  failed: { label: "Failed", className: "badge danger" },
};

export function StatusBadge({ status }: { status: WithdrawalStatus }) {
  const style = STYLES[status];
  return <span className={style.className}>{style.label}</span>;
}
