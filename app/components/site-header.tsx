"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { experience, profile } from "../data";
import { CopyText } from "./copy-text";
import { Portrait } from "./portrait";
import { SocialFan } from "./social-fan";

/**
 * What opens a page. The home page introduces the person, not only the role.
 * Inner pages leave that to the bar (see SiteNav), except on phones, where the
 * bar has no room for the name and it goes here.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const currentJob = experience.find((job) => job.current);
  const location = profile.location.replace(" — ", ", ");

  if (!isHome) {
    return (
      <header
        className="enter mb-10 leading-[1.4] sm:hidden"
        style={{ "--enter-y": "10px" } as React.CSSProperties}
      >
        <Link href="/" className="font-medium text-text">
          <Portrait className="mr-1.5 -translate-y-[0.1em]" />
          {profile.name}
        </Link>
        <p className="mt-1 text-muted">{profile.role}</p>
      </header>
    );
  }

  return (
    <header
      className="enter mb-10 leading-[1.4] sm:mb-14"
      style={{ "--enter-y": "10px" } as React.CSSProperties}
    >
      <div className="space-y-3 leading-[1.65] text-muted">
        <p
          id="intro-name"
          className="mb-5 flex items-center gap-2.5 font-heading text-[1.375rem] leading-tight font-semibold tracking-[-0.04em] text-text"
        >
          {profile.name}
          {/* A thin grey frame, slightly turned, so it reads as a photo
              placed next to the name. */}
          <Portrait className="rotate-[5deg] border-[1.5px] border-[var(--line-strong)] dark:border-[color-mix(in_srgb,var(--text-muted)_55%,transparent)]" />
        </p>
        <p>
          {profile.role} from {location}. I build LLM agents, RAG
          pipelines, multimodal search and automations. I take them from
          prototype to production, then keep improving them with real usage
          and feedback.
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
      </div>
    </header>
  );
}
