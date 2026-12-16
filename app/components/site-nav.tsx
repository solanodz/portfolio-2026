"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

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
 * The site's navigation: a line of text at the top of the column that scrolls
 * away with the page. On phones it is the first row; from `sm` up it takes no
 * height, so it sits on the right of whatever opens the page (the photo, or an
 * article's back link).
 */
export function SiteNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      className="relative z-10 mb-9 flex items-center text-sm sm:mb-0 sm:h-0 sm:items-start sm:justify-end"
    >
      <ul className="-my-2 -ml-2 flex sm:ml-0">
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

      <div className="-my-1.5 -mr-2 ml-auto flex sm:ml-1">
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
  );
}
