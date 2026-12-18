"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { experience, profile } from "../data";
import { ArticleIcon } from "./article-icon";
import { CopyText } from "./copy-text";
import { Portrait } from "./portrait";
import { SocialFan } from "./social-fan";

/**
 * The whole navigation: the name is the way home.
 *
 * The home page introduces the person, not only the role. Inner pages keep
 * the short version so the introduction does not repeat above every article.
 * Articles drop the photo too: just the name and role, small, in the page's
 * top-left corner (in the flow on narrow screens), so the title leads. On
 * wide screens it stays fixed there, above the article index.
 */
type LatestArticle = { slug: string; title: string; date: string };

export function SiteHeader({ latest }: { latest?: LatestArticle }) {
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
      // On wide screens the nav sits on the first line, top right; the home
      // intro is a full-width sentence, so it starts on the line below.
      className={`enter relative mb-10 leading-[1.4] sm:mb-14 ${isHome ? "sm:pt-12" : ""}`}
      style={{ "--enter-y": "10px" } as React.CSSProperties}
    >
      <div className="min-w-0">
        {isHome ? (
          <div className="space-y-3 leading-[1.65] text-muted">
            <p className="mb-5 flex items-center gap-3.5 text-xl leading-tight font-medium text-text">
              {profile.name}
              {/* A thin grey frame, slightly turned, so it reads as a photo
                  placed next to the name. */}
              <Portrait className="rotate-[5deg] border-[1.5px] border-[var(--line-strong)] dark:border-[color-mix(in_srgb,var(--text-muted)_55%,transparent)]" />
            </p>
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
            <p>
              Write to me at{" "}
              <CopyText
                value={profile.email}
                copiedLabel="Copied to clipboard"
                className="copy-email"
                labelClassName="text-text"
                event="copy_email"
                eventProperties={{ source: "intro" }}
              >
                {profile.email}
              </CopyText>
              , or find me here
              <SocialFan />
            </p>
            {latest ? (
              // The newest article on one line, like a Writing row with a
              // smaller glyph centred on the title, under a small label.
              <div className="pt-3">
                <p className="text-sm text-muted">Latest article</p>
                <Link
                  href={`/blog/${latest.slug}`}
                  className="row row-interactive row-compact mt-1"
                >
                  <span className="flex items-center gap-3">
                    <ArticleIcon slug={latest.slug} />
                    <span className="min-w-0 flex-1 text-text">
                      {latest.title}
                    </span>
                    <span className="shrink-0 text-sm tabular-nums">
                      {latest.date}
                    </span>
                  </span>
                </Link>
              </div>
            ) : null}
          </div>
        ) : (
          <>
            <Link href="/" className="font-medium text-text">
              <Portrait className="mr-1.5 -translate-y-[0.1em]" />
              {profile.name}
            </Link>
            <p className="mt-1 text-muted">{profile.role}</p>
          </>
        )}
      </div>
    </header>
  );
}
