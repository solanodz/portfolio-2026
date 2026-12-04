"use client";

import { useEffect, useState } from "react";

import type { ArticleHeading } from "@/lib/article-headings";
import { cn } from "@/lib/utils";

/**
 * The article's index, in the left margin on wide screens. It stays out of
 * the way until the title has scrolled past, then fades in, and marks the
 * section being read. Narrow screens skip it: there is no margin to put it
 * in, and the article is short enough to scroll.
 */
export function ArticleToc({ headings }: { headings: ArticleHeading[] }) {
  const [visible, setVisible] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    const title = document.getElementById("article-title");
    if (!title) return;

    const observer = new IntersectionObserver(
      ([entry]) =>
        setVisible(!entry.isIntersecting && entry.boundingClientRect.top < 0),
      { threshold: 0 },
    );
    observer.observe(title);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      // The section being read is the last heading above the top fifth.
      const line = window.innerHeight * 0.2;
      let current: string | null = null;
      for (const heading of headings) {
        const element = document.getElementById(heading.id);
        if (element && element.getBoundingClientRect().top <= line) {
          current = heading.id;
        }
      }
      setActiveId(current);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [headings]);

  if (headings.length < 2) return null;

  return (
    <nav
      aria-label="On this page"
      className="toc hidden min-[85rem]:block"
      data-visible={visible || undefined}
    >
      <p className="text-xs text-faint">On this page</p>
      <ol className="mt-3 space-y-2 text-[0.8125rem] leading-snug">
        {headings.map((heading) => (
          <li key={heading.id} className={cn(heading.depth === 3 && "pl-3")}>
            <a
              href={`#${heading.id}`}
              aria-current={activeId === heading.id ? "location" : undefined}
              className="toc-link"
            >
              {heading.title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
