import Link from "next/link";

import { cn } from "@/lib/utils";

type SectionProps = {
  title: string;
  /** Optional quiet link on the heading's right edge. */
  action?: { href: string; label: string };
  /** Entrance delay in ms. Omit on pages whose container already animates. */
  enterDelay?: number;
  /** Tighter heading gap for sections that hold rows (rows carry own padding). */
  rows?: boolean;
  as?: "h2" | "h3";
  className?: string;
  children: React.ReactNode;
};

export function Section({
  title,
  action,
  enterDelay,
  rows = false,
  as: Heading = "h2",
  className,
  children,
}: SectionProps) {
  const animated = enterDelay !== undefined;

  return (
    <section
      className={cn(animated && "enter", className)}
      style={
        animated
          ? ({
              "--enter-delay": `${enterDelay}ms`,
              "--enter-y": "6px",
            } as React.CSSProperties)
          : undefined
      }
    >
      <div
        className={cn(
          "flex items-baseline justify-between gap-3",
          rows ? "mb-3" : "mb-5",
        )}
      >
        <Heading className="font-medium text-text">{title}</Heading>
        {action ? (
          <Link href={action.href} className="control shrink-0 text-sm">
            {action.label}
          </Link>
        ) : null}
      </div>
      {children}
    </section>
  );
}
