import Link from "next/link";

import { cn } from "@/lib/utils";

type RowProps = {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Right-aligned detail on the title line (a date, a period). */
  meta?: React.ReactNode;
  /** Extra muted line under the description. */
  footnote?: React.ReactNode;
  /** A small mark in a fixed slot left of the text. */
  icon?: React.ReactNode;
  href?: string;
  className?: string;
};

function RowBody({ icon, ...text }: RowProps) {
  if (!icon) return <RowText {...text} />;

  return (
    <span className="flex gap-4">
      <span className="mt-0.5 shrink-0">{icon}</span>
      <span className="flex min-w-0 flex-1 flex-col">
        <RowText {...text} />
      </span>
    </span>
  );
}

function RowText({ title, description, meta, footnote }: RowProps) {
  return (
    <>
      <span className="flex flex-wrap items-baseline justify-between gap-x-4">
        <span className="min-w-0 text-text">{title}</span>
        {meta ? (
          <span className="shrink-0 text-sm text-muted tabular-nums">
            {meta}
          </span>
        ) : null}
      </span>
      {description ? <span className="text-muted">{description}</span> : null}
      {footnote ? (
        <span className="mt-1 text-sm text-muted">{footnote}</span>
      ) : null}
    </>
  );
}

/**
 * The site's one list item. With `href` it is a link with hover and press
 * fills; without it, the same typography as plain content.
 */
export function Row({ href, className, ...body }: RowProps) {
  if (!href) {
    return (
      <div className={cn("row", className)}>
        <RowBody {...body} />
      </div>
    );
  }

  const isExternal = /^https?:\/\//.test(href);

  if (isExternal) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={cn("row row-interactive", className)}
      >
        <RowBody {...body} />
      </a>
    );
  }

  return (
    <Link href={href} className={cn("row row-interactive", className)}>
      <RowBody {...body} />
    </Link>
  );
}

export function RowList({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <ul className={cn("flex flex-col gap-1", className)}>{children}</ul>;
}
