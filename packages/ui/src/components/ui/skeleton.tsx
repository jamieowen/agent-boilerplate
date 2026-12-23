// From shadcn/ui (new-york-v4, shadcn-ui/ui@b37b8de). Ours to edit; imports point at @repo/ui.
import { cn } from "@repo/ui/lib/utils"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("animate-pulse rounded-md bg-accent", className)}
      {...props}
    />
  )
}

export { Skeleton }
