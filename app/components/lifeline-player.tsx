"use client";

import { useEffect, useRef, type ComponentProps } from "react";

/**
 * Plays the timeline's drawing once, the first time it comes into view.
 * Nothing is tied to the scroll position: the trigger only starts it.
 *
 * `data-armed` (set after mount, and only without reduced motion) puts the
 * pieces in their starting state; `data-play` runs the drawing. Without
 * JavaScript, or with reduced motion, the timeline simply shows as is.
 */
export function LifelinePlayer(props: ComponentProps<"div">) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    node.dataset.armed = "";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        node.dataset.play = "";
        observer.disconnect();
      },
      { threshold: 0.6 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return <div ref={ref} {...props} />;
}
