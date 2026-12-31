import Link from "next/link";

import { cn } from "@/lib/utils";

type SectionProps = {
  title: string;
  /** Optional line under the title, marked over in the accent colour. */
  subtitle?: React.ReactNode;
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
  subtitle,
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
      <div className={rows ? "mb-4" : "mb-6"}>
        <div className="flex items-baseline justify-between gap-3">
          {/* Larger and heavier than body text, so each section clearly starts. */}
          <Heading className="font-heading text-[1.375rem] leading-tight font-semibold tracking-[-0.04em] text-text">
            {title}
          </Heading>
          {action ? (
            <Link href={action.href} className="control shrink-0 text-sm">
              {action.label}
            </Link>
          ) : null}
        </div>
        {subtitle ? (
          <p className="mt-2">
            <span className="highlight">{subtitle}</span>
          </p>
        ) : null}
      </div>
      {children}
    </section>
  );
}
