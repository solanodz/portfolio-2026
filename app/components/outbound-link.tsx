"use client";

import { trackEvent } from "@/lib/analytics";

type OutboundLinkProps = {
  href: string;
  label: string;
  className?: string;
  children: React.ReactNode;
};

/** An external link that records which destination the visitor chose. */
export function OutboundLink({
  href,
  label,
  className,
  children,
}: OutboundLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={() => trackEvent("outbound_click", { label, href })}
    >
      {children}
    </a>
  );
}
