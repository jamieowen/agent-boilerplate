export interface StatusCardProps {
  children: React.ReactNode;
  tone?: "muted" | "error";
}

/** A one-line card for in-progress and error states of a tool call. */
export function StatusCard({ children, tone = "muted" }: StatusCardProps) {
  return <div className={`tool-card tool-card-${tone}`}>{children}</div>;
}
