"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { trackEvent } from "@/lib/analytics";

/**
 * A shell command you can take with you: prompt, command, a resting caret,
 * and a copy button that confirms in place.
 */
export function CommandLine({ command }: { command: string }) {
  const [copied, setCopied] = useState(false);
  const timeout = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timeout.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
    } catch {
      return;
    }
    trackEvent("copy_command", { command });
    setCopied(true);
    clearTimeout(timeout.current);
    timeout.current = setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="command">
      <code className="min-w-0 truncate font-mono text-[0.8125rem]">
        <span aria-hidden className="text-faint select-none">
          ${" "}
        </span>
        {command}
        <span aria-hidden className="command-caret" />
      </code>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? "Copied" : "Copy command"}
        className="control swap -m-1.5 shrink-0 rounded-md p-1.5"
      >
        <Copy
          aria-hidden
          strokeWidth={1.5}
          data-hidden={copied}
          className="size-3.5"
        />
        <Check
          aria-hidden
          strokeWidth={1.5}
          data-hidden={!copied}
          className="size-3.5"
        />
        <span role="status" className="sr-only">
          {copied ? "Copied" : ""}
        </span>
      </button>
    </div>
  );
}
