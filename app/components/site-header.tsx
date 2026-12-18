"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { experience, profile } from "../data";
import { Portrait } from "./portrait";

/**
 * The whole navigation: the name is the way home.
 *
 * The home page introduces the person, not only the role. Inner pages keep
 * the short version so the introduction does not repeat above every article.
 * Articles drop the photo too: just the name and role, small, in the page's
 * top-left corner (in the flow on narrow screens), so the title leads. On
 * wide screens it stays fixed there, above the article index.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isArticle = pathname.startsWith("/blog/");
  const currentJob = experience.find((job) => job.current);
  const location = profile.location.replace(" — ", ", ");

  if (isArticle) {
    return (
      <header
        className="enter mb-10 text-sm leading-[1.4] lg:absolute lg:top-8 lg:left-8 lg:m-0 xl:fixed xl:z-10"
        style={{ "--enter-y": "6px" } as React.CSSProperties}
      >
        <Link href="/" className="font-medium text-text">
          {profile.name}
        </Link>
        <p className="text-muted">{profile.role}</p>
      </header>
    );
  }

  return (
    <header
      className="enter relative mb-10 leading-[1.4] sm:mb-14"
      style={{ "--enter-y": "10px" } as React.CSSProperties}
    >
      <Portrait />
      <div className="min-w-0">
        <Link href="/" className="font-medium text-text">
          {profile.name}
        </Link>

        {isHome ? (
          <div className="mt-1 space-y-3 leading-[1.65] text-muted">
            <p>
              <span className="mark">{profile.role}</span> from {location}. I
              build LLM agents, RAG pipelines, multimodal search and
              automations. I take them from{" "}
              <span className="mark">prototype to production</span>, then keep
              improving them with real usage and feedback.
              {currentJob ? (
                <>
                  {" "}
                  Working at{" "}
                  {currentJob.website ? (
                    <a
                      href={currentJob.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link"
                    >
                      {currentJob.company}
                    </a>
                  ) : (
                    currentJob.company
                  )}
                  .
                </>
              ) : null}
            </p>
            <p>
              Away from the screen I&apos;m usually at the gym, on a golf
              course, or up in the mountains on my mountain bike.
            </p>
          </div>
        ) : (
          <p className="text-muted">{profile.role}</p>
        )}
      </div>
    </header>
  );
}
