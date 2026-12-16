"use client";

import { Pause, Play } from "lucide-react";
import { useState } from "react";

import { trackEvent } from "@/lib/analytics";

/**
 * Frame for a figure that loops: the same as a still one, plus a button
 * beside the caption that freezes it where it is and picks it up from there.
 * Visitors who ask for reduced motion get the still figure, so no button.
 */
export function AnimatedFigure({
  name,
  caption,
  children,
}: {
  /** The figure's name in its fence, for analytics. */
  name: string;
  caption: React.ReactNode;
  children: React.ReactNode;
}) {
  const [paused, setPaused] = useState(false);

  return (
    <figure className="mt-8" data-paused={paused || undefined}>
      {children}
      <div className="mt-3 flex items-start justify-between gap-4 text-sm">
        <figcaption className="text-muted">{caption}</figcaption>
        <button
          type="button"
          onClick={() => {
            setPaused(!paused);
            trackEvent("figure_animation_toggle", {
              figure: name,
              paused: !paused,
            });
          }}
          aria-label={paused ? "Play animation" : "Pause animation"}
          className="control swap -m-2 shrink-0 rounded-md p-2 motion-reduce:hidden"
        >
          <Pause
            aria-hidden
            strokeWidth={1.5}
            data-hidden={paused}
            className="size-4"
          />
          <Play
            aria-hidden
            strokeWidth={1.5}
            data-hidden={!paused}
            className="size-4"
          />
        </button>
      </div>
    </figure>
  );
}
