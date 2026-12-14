"use client";

import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useId, useMemo, useRef, useState } from "react";

import { trackEvent } from "@/lib/analytics";
import { profile } from "../data";

type PaletteArticle = { slug: string; title: string };

type Command = {
  id: string;
  group: "Pages" | "Writing" | "Actions";
  label: string;
  /** Extra words the search should match. */
  keywords?: string;
  run: () => void;
};

/** The list handles pointer events once; each option carries its position. */
function positionOf(target: EventTarget): number | null {
  const option = (target as Element).closest<HTMLElement>("[data-position]");
  return option ? Number(option.dataset.position) : null;
}

/**
 * A command palette on ⌘K (Ctrl+K), built on the native <dialog>.
 *
 * It opens and closes without animation on purpose: a keyboard shortcut used
 * many times a day should answer instantly. The highlighted item also moves
 * without a transition, for the same reason.
 */
export function CommandPalette({ articles }: { articles: PaletteArticle[] }) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const commands = useMemo<Command[]>(() => {
    const go = (href: string) => () => router.push(href);
    const external = (href: string) => () =>
      window.open(href, "_blank", "noopener,noreferrer");

    return [
      { id: "home", group: "Pages", label: "Home", run: go("/") },
      {
        id: "experience",
        group: "Pages",
        label: "Experience",
        keywords: "work jobs career",
        run: go("/experience"),
      },
      {
        id: "workflow",
        group: "Pages",
        label: "How I work with AI",
        keywords: "workflow agents skills",
        run: go("/workflow"),
      },
      {
        id: "writing",
        group: "Pages",
        label: "Writing",
        keywords: "blog articles",
        run: go("/blog"),
      },
      ...articles.map<Command>((article) => ({
        id: `article-${article.slug}`,
        group: "Writing",
        label: article.title,
        run: go(`/blog/${article.slug}`),
      })),
      {
        id: "copy-email",
        group: "Actions",
        label: "Copy email address",
        keywords: "contact mail",
        run: () => {
          void navigator.clipboard?.writeText(profile.email);
        },
      },
      {
        id: "theme",
        group: "Actions",
        label: "Switch color theme",
        keywords: "dark light mode color",
        run: () => setTheme(resolvedTheme === "dark" ? "light" : "dark"),
      },
      ...profile.links
        .filter((link) => link.label !== "Email")
        .map<Command>((link) => ({
        id: `link-${link.label}`,
        group: "Actions",
        label: `Open ${link.label}`,
        run: external(link.href),
      })),
    ];
  }, [articles, resolvedTheme, router, setTheme]);

  const results = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (words.length === 0) return commands;
    return commands.filter((command) => {
      const text = `${command.label} ${command.keywords ?? ""}`.toLowerCase();
      return words.every((word) => text.includes(word));
    });
  }, [commands, query]);

  const activeIndex = Math.min(index, Math.max(0, results.length - 1));
  const active = results[activeIndex];

  useEffect(() => {
    function open() {
      const dialog = dialogRef.current;
      if (!dialog || dialog.open) return;
      setQuery("");
      setIndex(0);
      setCopied(false);
      dialog.showModal();
      inputRef.current?.focus();
      trackEvent("command_palette_open");
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey))
        return;
      event.preventDefault();
      if (dialogRef.current?.open) dialogRef.current.close();
      else open();
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("palette:open", open);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("palette:open", open);
    };
  }, []);

  // Keep the highlighted item in view while arrowing through a long list.
  useEffect(() => {
    listRef.current
      ?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, results]);

  function run(command: Command) {
    trackEvent("command_palette_run", {
      command_id: command.id,
      group: command.group,
    });
    command.run();
    if (command.id === "copy-email") {
      trackEvent("copy_email", { source: "command_palette" });
      setCopied(true);
      window.setTimeout(() => dialogRef.current?.close(), 700);
      return;
    }
    dialogRef.current?.close();
  }

  function onInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (results.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setIndex((activeIndex + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setIndex((activeIndex - 1 + results.length) % results.length);
    } else if (event.key === "Enter" && active) {
      event.preventDefault();
      run(active);
    }
  }

  let lastGroup: Command["group"] | null = null;

  return (
    <dialog
      ref={dialogRef}
      className="palette"
      aria-label="Search the site"
      onClick={(event) => {
        // A click on the backdrop lands on the dialog element itself.
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className="palette-panel">
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={active ? `${listId}-${active.id}` : undefined}
          aria-autocomplete="list"
          autoComplete="off"
          spellCheck={false}
          placeholder="Search pages, writing and actions"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setIndex(0);
          }}
          onKeyDown={onInputKeyDown}
          className="palette-input"
        />

        <div
          ref={listRef}
          id={listId}
          role="listbox"
          className="palette-list"
          onPointerMove={(event) => {
            const position = positionOf(event.target);
            if (position !== null && position !== activeIndex)
              setIndex(position);
          }}
          onClick={(event) => {
            const position = positionOf(event.target);
            const command = position === null ? undefined : results[position];
            if (command) run(command);
          }}
        >
          {results.length === 0 ? (
            <p className="palette-empty">
              Nothing matches “{query}”. Try a page name or an article title.
            </p>
          ) : (
            results.map((command, position) => {
              const heading =
                command.group !== lastGroup ? command.group : null;
              lastGroup = command.group;
              const selected = position === activeIndex;

              return (
                <div key={command.id} role="presentation">
                  {heading ? (
                    <p role="presentation" className="palette-group">
                      {heading}
                    </p>
                  ) : null}
                  <div
                    id={`${listId}-${command.id}`}
                    role="option"
                    aria-selected={selected}
                    className="palette-item"
                    data-position={position}
                  >
                    {command.id === "copy-email" && copied
                      ? "Email address copied"
                      : command.label}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <p className="palette-hints" aria-hidden>
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> move
          </span>
          <span>
            <kbd>↵</kbd> open
          </span>
          <span>
            <kbd>esc</kbd> close
          </span>
        </p>
      </div>
    </dialog>
  );
}
