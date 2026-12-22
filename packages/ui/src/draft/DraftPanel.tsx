import { cva } from "class-variance-authority";
import { Badge } from "@repo/ui/components/ui/badge";
import { cn } from "@repo/ui/lib/utils";

export interface DraftPanelProps {
  /** Captured values, by field name. */
  draft: Partial<Record<string, string>>;
  /** Fields to list, in order. Missing ones show as "Not set". Defaults to the draft's own keys. */
  fields?: readonly string[];
  title?: string;
  className?: string;
}

export const draftFieldVariants = cva("text-sm", {
  variants: {
    state: { filled: "text-foreground", empty: "text-muted-foreground italic" },
  },
  defaultVariants: { state: "filled" },
});

/** What the agent has captured so far. Presentational: the app passes the agent's `draft` state. */
export function DraftPanel({ draft, fields, title = "Draft", className }: DraftPanelProps) {
  const names = fields ?? Object.keys(draft);
  const filled = names.filter((name) => draft[name]).length;
  return (
    <section aria-label={title} className={cn("flex flex-col gap-4 p-4", className)}>
      <header className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">{title}</h2>
        {names.length > 0 && (
          <Badge variant={filled === names.length ? "default" : "secondary"}>
            {filled}/{names.length}
          </Badge>
        )}
      </header>
      {names.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nothing captured yet.</p>
      ) : (
        <dl className="flex flex-col gap-3">
          {names.map((name) => {
            const value = draft[name];
            return (
              <div key={name} className="flex flex-col gap-0.5">
                <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{name}</dt>
                <dd className={draftFieldVariants({ state: value ? "filled" : "empty" })}>{value || "Not set"}</dd>
              </div>
            );
          })}
        </dl>
      )}
    </section>
  );
}
