import type { JobProgress } from "@repo/schemas";
import { cn } from "@repo/ui/lib/utils";

export interface BuildProgressProps {
  title: string;
  job?: JobProgress;
  /** An earlier version exists. */
  updating?: boolean;
  className?: string;
}

/** A background build's current step and how far it has got. */
export function BuildProgress({ title, job, updating, className }: BuildProgressProps) {
  const percent = Math.round((job?.progress ?? 0) * 100);
  return (
    <div className={cn("w-full max-w-xl rounded-lg border bg-card p-4 text-sm", className)}>
      <div className="flex justify-between gap-3">
        <p className="min-w-0 truncate font-medium">
          {updating ? "Updating" : "Creating"} {title}
        </p>
        <p role="status" className="shrink-0 text-muted-foreground">
          {job?.step ?? "Starting"}
        </p>
      </div>
      <div
        role="progressbar"
        aria-label={`${updating ? "Updating" : "Creating"} ${title}`}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted"
      >
        <div className="h-full rounded-full bg-primary transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
