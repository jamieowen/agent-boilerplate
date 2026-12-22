import { cva, type VariantProps } from "class-variance-authority";
import { AlertCircle, Info, Loader2 } from "lucide-react";
import { Alert, AlertDescription } from "@repo/ui/components/ui/alert";
import { cn } from "@repo/ui/lib/utils";

export const statusCardVariants = cva("w-full max-w-xl", {
  variants: {
    tone: {
      muted: "bg-muted/50 text-muted-foreground",
      loading: "text-muted-foreground",
      error: "border-destructive/40",
    },
  },
  defaultVariants: { tone: "muted" },
});

const icons = { muted: Info, loading: Loader2, error: AlertCircle } as const;

export interface StatusCardProps extends VariantProps<typeof statusCardVariants> {
  children: React.ReactNode;
  className?: string;
}

/** A one-line card for in-progress and error states of a tool call. */
export function StatusCard({ children, tone = "muted", className }: StatusCardProps) {
  const key = tone ?? "muted";
  const Icon = icons[key];
  return (
    <Alert
      variant={key === "error" ? "destructive" : "default"}
      role={key === "error" ? "alert" : "status"}
      className={cn(statusCardVariants({ tone: key }), className)}
    >
      <Icon aria-hidden className={cn(key === "loading" && "animate-spin motion-reduce:animate-none")} />
      <AlertDescription className={cn(key !== "error" && "text-inherit")}>{children}</AlertDescription>
    </Alert>
  );
}
