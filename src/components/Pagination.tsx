interface PaginationProps {
  offset: number;
  limit: number;
  total: number;
  onOffsetChange: (newOffset: number) => void;
}

export function Pagination({ offset, limit, total, onOffsetChange }: PaginationProps) {
  const start = total === 0 ? 0 : offset + 1;
  const end = Math.min(offset + limit, total);
  const hasPrev = offset > 0;
  const hasNext = offset + limit < total;

  return (
    <div className="row" style={{ alignItems: "center", gap: 12 }}>
      <button
        onClick={() => onOffsetChange(Math.max(0, offset - limit))}
        disabled={!hasPrev}
      >
        Previous
      </button>
      <span className="muted">
        {start}–{end} of {total}
      </span>
      <button onClick={() => onOffsetChange(offset + limit)} disabled={!hasNext}>
        Next
      </button>
    </div>
  );
}
