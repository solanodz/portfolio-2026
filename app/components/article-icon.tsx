"use client";

import { useEffect, useRef } from "react";

/**
 * One solid black-and-white glyph per article, chosen for the article's
 * idea. They are drawn and animated in Blender (see blender/article_icons.py)
 * into public/article-icons, one strip of frames each: the resting glyph,
 * then its motion (styled by `.row-icon` in globals.css).
 *
 * - taste: fork and knife, they clink
 * - prototype to production: a road, something runs it and arrives
 * - assume the model is wrong: a shield, its check is drawn again
 * - skills that agents follow: a clipboard, its rows are ticked off
 * - evals: a flask, a wave runs through the liquid
 * - thinking fast and slow: an hourglass, it turns over and the sand runs
 * - essence and accident: a puzzle piece, lifted and pressed into place
 * - fooled by randomness: a die, thrown twice
 * - the lock has a deadline: a padlock, sprung open and pushed shut
 *
 * A new article needs its glyph added to the Blender script and its slug
 * added here. `play` is the length of the motion in ms.
 */
const marks: Record<string, { name: string; play: number }> = {
  "if-you-want-good-taste-you-have-to-eat": { name: "taste", play: 900 },
  "from-prototype-to-production": { name: "route", play: 1000 },
  "shipping-ai-systems": { name: "shield", play: 800 },
  "writing-agent-skills": { name: "checklist", play: 1100 },
  "evaluating-llm-features": { name: "flask", play: 1100 },
  "a-machine-that-only-thinks-fast": { name: "hourglass", play: 1500 },
  "whats-left-when-code-is-cheap": { name: "puzzle", play: 900 },
  "fooled-by-one-good-run": { name: "dice", play: 1200 },
  "the-lock-has-a-deadline": { name: "lock", play: 1000 },
  // Shares the evals flask: it is the same subject, measured on my own package.
  "measuring-my-agent-skills": { name: "flask", play: 1100 },
};

export function ArticleIcon({ slug }: { slug: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const mark = marks[slug];

  // The motion starts when the pointer enters the row and always runs to
  // its end: leaving halfway does not cut it, entering again does not
  // restart it. Touch and reduced motion get the still glyph.
  useEffect(() => {
    const icon = ref.current;
    const row = icon?.closest(".row-interactive");
    if (!icon || !row) return;

    const canPlay = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    const play = () => {
      if (canPlay.matches) icon.dataset.playing = "";
    };
    const stop = () => {
      delete icon.dataset.playing;
    };

    row.addEventListener("pointerenter", play);
    icon.addEventListener("animationend", stop);
    icon.addEventListener("animationcancel", stop);
    return () => {
      row.removeEventListener("pointerenter", play);
      icon.removeEventListener("animationend", stop);
      icon.removeEventListener("animationcancel", stop);
    };
  }, []);

  if (!mark) return null;

  const mask = `url(/article-icons/${mark.name}.webp)`;

  return (
    <span
      ref={ref}
      aria-hidden
      className="row-icon"
      style={{ "--play": `${mark.play}ms` } as React.CSSProperties}
    >
      <span
        className="row-icon-strip"
        style={{ maskImage: mask, WebkitMaskImage: mask }}
      />
    </span>
  );
}
