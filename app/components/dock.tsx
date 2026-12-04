"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { ThemeToggle } from "./theme-toggle";

const items = [
  { href: "/", label: "Home", isActive: (path: string) => path === "/" },
  {
    href: "/experience",
    label: "Experience",
    isActive: (path: string) => path.startsWith("/experience"),
  },
  {
    href: "/workflow",
    label: "Workflow",
    isActive: (path: string) => path.startsWith("/workflow"),
  },
  {
    href: "/blog",
    label: "Writing",
    isActive: (path: string) => path.startsWith("/blog"),
  },
];

/**
 * The site's navigation: a bar floating at the bottom center of every page.
 *
 * The active pill is not an element that moves. The list is drawn twice: once
 * quiet, once lit, and the lit copy is clipped to the current page.
 * Changing page slides the clip, so text changes color exactly where the pill
 * edge passes over it.
 */
export function Dock() {
  const pathname = usePathname();
  const tabsRef = useRef<HTMLDivElement>(null);
  const [clip, setClip] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  const activeIndex = items.findIndex((item) => item.isActive(pathname));

  useLayoutEffect(() => {
    const tabs = tabsRef.current;
    if (!tabs) return;

    const measure = () => {
      const link = tabs.querySelectorAll<HTMLElement>(".dock-list a")[
        activeIndex
      ];
      if (!link || tabs.offsetWidth === 0) {
        setClip(null);
        return;
      }
      const left = link.offsetLeft;
      const right = tabs.offsetWidth - (left + link.offsetWidth);
      setClip(`inset(0 ${right}px 0 ${left}px round 999px)`);
    };

    measure();
    // Fonts loading or a resize change the link widths.
    const resize = new ResizeObserver(measure);
    resize.observe(tabs);
    return () => resize.disconnect();
  }, [activeIndex]);

  // The first placement should not slide in from the left edge.
  useEffect(() => {
    if (clip === null || ready) return;
    const id = window.setTimeout(() => setReady(true), 50);
    return () => window.clearTimeout(id);
  }, [clip, ready]);

  return (
    <nav aria-label="Main" className="dock backdrop-blur-md">
      <div ref={tabsRef} className="dock-tabs">
        <ul className="dock-list">
          {items.map((item, index) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={index === activeIndex ? "page" : undefined}
                className="dock-link"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <ul
          aria-hidden
          className="dock-list dock-list-active"
          data-ready={ready ? "" : undefined}
          style={
            clip ? { clipPath: clip } : { visibility: "hidden" as const }
          }
        >
          {items.map((item) => (
            <li key={item.href}>
              <span className="dock-link">{item.label}</span>
            </li>
          ))}
        </ul>
      </div>

      <button
        type="button"
        aria-label="Search the site"
        className="dock-search control"
        onClick={() => window.dispatchEvent(new Event("palette:open"))}
      >
        <Search aria-hidden strokeWidth={1.5} className="size-4" />
        <kbd>⌘K</kbd>
      </button>

      <ThemeToggle className="dock-theme rounded-full" />
    </nav>
  );
}
