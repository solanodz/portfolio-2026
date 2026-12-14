"use client";

import { ChevronDown, Lock } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import {
  getExperienceCompanyId,
  getExperienceProjectId,
} from "@/lib/experience-anchors";
import {
  formatDurationLabel,
  formatExperiencePeriod,
  getDurationMonths,
} from "@/lib/experience-duration";
import { experience } from "../data";
import { ProjectDetail } from "./project-detail";

type Job = (typeof experience)[number];
type Highlights = NonNullable<Job["highlights"]>;

function CompanyLogo({
  src,
  alt,
  href,
  backgroundClassName,
}: {
  src: string;
  alt: string;
  href?: string;
  backgroundClassName?: string;
}) {
  const logo = (
    <span
      className={cn(
        "block size-6 shrink-0 overflow-hidden rounded-md border-2 border-line-strong",
        backgroundClassName,
      )}
    >
      <Image
        src={src}
        alt=""
        width={48}
        height={48}
        unoptimized
        className={cn(
          "size-full",
          backgroundClassName ? "object-contain p-0.5" : "object-cover",
        )}
      />
    </span>
  );

  if (!href) {
    return logo;
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Visit ${alt}`}
      className="shrink-0 rounded-md"
    >
      {logo}
    </a>
  );
}

function ProjectList({
  parentId,
  scopeId,
  jobId,
  highlights,
}: {
  parentId: string;
  scopeId: string;
  jobId: string;
  highlights: Highlights;
}) {
  const [openItems, setOpenItems] = useState<Set<string>>(() => new Set());

  if (highlights.length === 0) {
    return null;
  }

  const toggle = (itemId: string) => {
    setOpenItems((prev) => {
      const next = new Set(prev);
      if (next.has(itemId)) {
        next.delete(itemId);
      } else {
        next.add(itemId);
      }
      return next;
    });
  };

  return (
    <ul className="mt-3 flex flex-col">
      {highlights.map((highlight, index) => {
        const itemId = `${parentId}-${index}`;
        const panelId = `${itemId}-panel`;
        const isOpen = openItems.has(itemId);

        return (
          <li key={highlight.title}>
            <button
              type="button"
              id={getExperienceProjectId(jobId, scopeId, highlight.title)}
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => {
                if (!isOpen) {
                  trackEvent("experience_project_open", {
                    title: highlight.title,
                    job: jobId,
                  });
                }
                toggle(itemId);
              }}
              className="row row-interactive w-[calc(100%+2rem)] scroll-mt-8 flex-row items-center justify-between gap-4 py-2"
            >
              <span className="min-w-0 text-text">{highlight.title}</span>
              <ChevronDown
                aria-hidden
                strokeWidth={1.5}
                className={cn(
                  "size-4 shrink-0 text-muted transition-[rotate] duration-200 ease-out",
                  isOpen && "rotate-180",
                )}
              />
            </button>

            <div
              id={panelId}
              data-open={isOpen}
              inert={!isOpen}
              className="disclosure"
            >
              <div>
                <div className="measure pt-1 pb-4">
                  <ProjectDetail detail={highlight.detail} />
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Engagement({
  context,
  summary,
  parentId,
  scopeId,
  jobId,
  highlights,
  stack,
  className,
}: {
  context: string;
  summary: string;
  parentId: string;
  scopeId: string;
  jobId: string;
  highlights: Highlights;
  stack?: string[];
  className?: string;
}) {
  return (
    <div className={cn("mt-8", className)}>
      <h3 className="font-medium text-text">{context}</h3>
      <p className="measure mt-1 leading-[1.65] text-muted">{summary}</p>

      {stack?.length ? (
        <p className="measure mt-3 text-sm leading-relaxed text-muted">
          <span className="text-text">Stack</span> {stack.join(", ")}
        </p>
      ) : null}

      <ProjectList
        parentId={parentId}
        scopeId={scopeId}
        jobId={jobId}
        highlights={highlights}
      />
    </div>
  );
}

/**
 * Details for a role that cannot be disclosed yet: the content sits under a
 * pane of frosted glass, so its shape shows through but the words don't,
 * with a short status note on the glass.
 */
function ObscuredDetails({
  message,
  children,
}: {
  message: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative">
      <div aria-hidden="true" inert className="blur-[3px] select-none">
        {children}
      </div>
      <div className="glass backdrop-blur-md backdrop-saturate-150">
        <p className="glass-note">
          <Lock aria-hidden size={13} strokeWidth={1.75} />
          {message}
        </p>
      </div>
    </div>
  );
}

function WorkGroup({ job }: { job: Job }) {
  const details = job.clients ? (
    <>
      <p className="measure mt-4 leading-[1.65] text-muted">{job.summary}</p>
      {job.clients.map((client) => (
        <Engagement
          key={client.id}
          context={client.context}
          summary={client.summary}
          parentId={`${job.id}-${client.id}`}
          scopeId={client.id}
          jobId={job.id}
          highlights={client.highlights}
          stack={client.stack ?? job.stack}
        />
      ))}
    </>
  ) : job.context && job.highlights ? (
    <Engagement
      context={job.context}
      summary={job.summary}
      parentId={job.id}
      scopeId={job.id}
      jobId={job.id}
      highlights={job.highlights}
      stack={job.stack}
      className="mt-4"
    />
  ) : (
    <p className="measure mt-4 leading-[1.65] text-muted">{job.summary}</p>
  );

  return (
    <article id={getExperienceCompanyId(job.id)} className="scroll-mt-8">
      <div className="flex items-center gap-3">
        {job.logo ? (
          <CompanyLogo
            src={job.logo}
            alt={job.company}
            href={job.website}
            backgroundClassName={job.logoBackground}
          />
        ) : null}
        <div className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-4">
          <h2 className="font-semibold text-text">{job.company}</h2>
          <span className="text-sm text-muted tabular-nums">
            {formatExperiencePeriod(job.start, job.end)}
          </span>
        </div>
      </div>
      <p className="mt-1 text-muted">
        {job.role} ·{" "}
        {formatDurationLabel(getDurationMonths(job.start, job.end))}
      </p>

      {job.obscureDetails ? (
        <ObscuredDetails
          message={job.obscureDetailsMessage ?? "Recently started"}
        >
          {details}
        </ObscuredDetails>
      ) : (
        details
      )}
    </article>
  );
}

export function WorkPath() {
  return (
    <div className="flex flex-col gap-16 sm:gap-20">
      {experience.map((job) => (
        <WorkGroup key={job.id} job={job} />
      ))}
    </div>
  );
}
