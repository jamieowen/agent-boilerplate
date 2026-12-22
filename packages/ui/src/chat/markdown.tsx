"use client";

import { Check, Copy } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@repo/ui/components/ui/button";
import { cn } from "@repo/ui/lib/utils";

/*
 * Code in assistant messages. CopilotKit 1.93's markdown renderer (streamdown 1.6) decides
 * "inline or block" by whether the code's start and end are on the same line, and in practice
 * renders every fenced block as inline code, with its line breaks collapsed. These replace its
 * `pre` and `code` elements: blocks keep their lines and get a copy button, inline code is a
 * plain pill (no typography backticks), both in theme colours.
 */

type ElementProps<T extends keyof React.JSX.IntrinsicElements> = React.ComponentProps<T> & { node?: unknown };

function CodeBlock({ children, className, node: _node, ...props }: ElementProps<"pre">) {
  const ref = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(ref.current?.textContent ?? "");
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div className="group/code relative my-3">
      <pre
        ref={ref}
        className={cn(
          "overflow-x-auto rounded-lg border bg-muted p-4 pr-12 font-mono text-[0.85em] leading-relaxed whitespace-pre text-foreground",
          className,
        )}
        {...props}
      >
        {children}
      </pre>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={copied ? "Copied" : "Copy code"}
        className="absolute top-2 right-2 size-7 opacity-0 group-hover/code:opacity-100 focus-visible:opacity-100"
        onClick={copy}
      >
        {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
      </Button>
    </div>
  );
}

function Code({ className, node: _node, ...props }: ElementProps<"code">) {
  return (
    <code
      className={cn(
        "font-mono text-[0.9em] before:content-none after:content-none",
        // Inline only: blocks are styled by their <pre>.
        "[:not(pre)>&]:rounded [:not(pre)>&]:bg-muted [:not(pre)>&]:px-1.5 [:not(pre)>&]:py-0.5",
        className,
      )}
      {...props}
    />
  );
}

export const markdownComponents = { pre: CodeBlock, code: Code };

/** Props for CopilotChatAssistantMessage. */
export const assistantMessageSlot = { markdownRenderer: { components: markdownComponents } };

/** Pass to CopilotChat / CopilotChatView as `messageView`. */
export const messageViewSlot = { assistantMessage: assistantMessageSlot };
