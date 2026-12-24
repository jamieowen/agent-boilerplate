import { cva } from "class-variance-authority";
import type { PosterProps } from "@repo/schemas";
import { cn } from "@repo/ui/lib/utils";

/*
 * Runtime components are pixel-stable: fixed colours and font, no theme tokens and no `dark:` classes,
 * so a poster looks the same in light and dark mode and in a future headless export.
 */
export const posterVariants = cva(
  "flex aspect-[3/4] w-[360px] flex-col justify-between rounded-xl p-8 [font-family:system-ui,-apple-system,'Segoe_UI',sans-serif]",
  {
    variants: {
      style: {
        bold: "bg-[#111] font-extrabold text-white",
        minimal: "border border-[#ddd] bg-[#fafafa] text-[#222]",
        playful: "bg-linear-135 from-[#ffd6e8] to-[#c9e7ff] text-[#3a2a5d]",
      },
    },
    defaultVariants: { style: "minimal" },
  },
);

export function Poster({ className, ...props }: PosterProps & { className?: string }) {
  return (
    <div className={cn(posterVariants({ style: props.style }), className)}>
      <div>
        <h2 className="m-0 text-4xl leading-[1.05] font-bold">{props.title}</h2>
        <p className="mt-4 text-lg opacity-80">{props.subtitle}</p>
      </div>
      <div className="text-base">
        <div>{props.date}</div>
        <div>{props.location}</div>
      </div>
    </div>
  );
}
