"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useState } from "react";

import { profile } from "../data";
import { Portrait } from "./portrait";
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

/** Where the bar ends, in px from the top. The scroll padding in globals.css clears it. */
const barBottom = 60;

/**
 * The site's navigation, floating at the top. Its content keeps to the column.
 * At the top of a page it has no surface of its own; once the page scrolls
 * under it, it becomes a rounded frosted plate, a little wider than the column.
 *
 * From `sm` up the left side is the way home: photo and handle. The home page
 * already opens with both, so there they wait until the intro's name has gone
 * under the bar. Phones have no room for them (see SiteHeader).
 */
export function SiteNav() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [introGone, setIntroGone] = useState(false);
  const [settled, setSettled] = useState(false);
  const showName = !isHome || introGone;

  // Before paint, so a page reloaded halfway down opens with the bar as it was.
  useLayoutEffect(() => {
    const update = () => {
      setScrolled(window.scrollY > 4);
      const name = document.getElementById("intro-name");
      setIntroGone(
        name !== null && name.getBoundingClientRect().bottom < barBottom,
      );
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);

  // The bar only animates once the page has loaded and its scroll position is
  // back. Until then its changes are the page opening, not the reader scrolling.
  useEffect(() => {
    let frame = 0;
    const settle = () => {
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => setSettled(true));
      });
    };

    if (document.readyState === "complete") settle();
    else window.addEventListener("load", settle, { once: true });
    return () => {
      window.removeEventListener("load", settle);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    // The strip around the plate lets clicks through to the page.
    <div
      data-settled={settled || undefined}
      className="site-bar pointer-events-none fixed inset-x-0 top-3 z-20"
    >
      {/* The page fades out above the plate, so no cut line of text shows there. */}
      <div
        aria-hidden
        data-scrolled={scrolled || undefined}
        className="nav-fade absolute inset-x-0 -top-3 h-10 bg-linear-to-b from-bg from-30% to-transparent opacity-0 transition-opacity duration-200 ease-out data-scrolled:opacity-100"
      />
      <div className="pointer-events-auto relative isolate mx-auto flex h-12 max-w-[46.5rem] items-center px-6 text-sm">
        <div
          aria-hidden
          data-scrolled={scrolled || undefined}
          className="nav-plate absolute inset-x-2 inset-y-0 -z-10 rounded-2xl border border-line bg-bg/80 backdrop-blur-md backdrop-saturate-150"
        />
        <Link
          href="/"
          data-shown={showName || undefined}
          className="nav-name hidden items-center gap-2 font-medium text-text sm:flex"
        >
          <Portrait />
          {profile.handle}
        </Link>
        <nav
          aria-label="Main"
          className="flex flex-1 items-center sm:justify-end"
        >
          <ul className="-ml-2 flex sm:ml-0">
            {items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={item.isActive(pathname) ? "page" : undefined}
                  className="nav-link"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="-mr-2 ml-auto flex sm:ml-1">
            <button
              type="button"
              aria-label="Search the site"
              aria-keyshortcuts="Meta+K Control+K"
              className="control hidden p-2 sm:block"
              onClick={() => window.dispatchEvent(new Event("palette:open"))}
            >
              <Search aria-hidden strokeWidth={1.5} className="size-4" />
            </button>
            <ThemeToggle />
          </div>
        </nav>
      </div>
    </div>
  );
}
