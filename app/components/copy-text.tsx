"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

type CopyTextProps = {
  /** Text to copy, or a function evaluated at click time (e.g. for the URL). */
  value: string | (() => string);
  children: React.ReactNode;
  copiedLabel?: string;
  className?: string;
  /** Applied to both labels, e.g. `link` for an underlined inline control. */
  labelClassName?: string;
  /** Named analytics event fired after a successful copy. */
  event?: string;
  eventProperties?: Record<string, string | number | boolean | null | undefined>;
};

function legacyCopy(text: string) {
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.appendChild(field);
  field.select();

  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    field.remove();
  }
}

/**
 * Copies on click and confirms in place: the label crossfades to the
 * confirmation inside the same grid cell, so nothing around it shifts.
 */
export function CopyText({
  value,
  children,
  copiedLabel = "Copied",
  className,
  labelClassName,
  event,
  eventProperties,
}: CopyTextProps) {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timeoutRef.current), []);

  const handleCopy = useCallback(async () => {
    const text = typeof value === "function" ? value() : value;
    let ok = false;

    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      // The async API is missing on insecure origins (a phone hitting the dev
      // server over LAN) and can be denied by embedders; try the legacy path.
      ok = legacyCopy(text);
    }

    if (!ok) return;

    if (event) trackEvent(event, eventProperties);
    setCopied(true);
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setCopied(false), 1600);
  }, [event, eventProperties, value]);

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={cn("swap", className)}
    >
      <span data-hidden={copied} className={labelClassName}>
        {children}
      </span>
      <span data-hidden={!copied} aria-hidden className={labelClassName}>
        {copiedLabel}
      </span>
      <span role="status" className="sr-only">
        {copied ? copiedLabel : ""}
      </span>
    </button>
  );
}
