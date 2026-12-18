import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";

import { experience } from "../data";
import { getExperienceCompanyId } from "@/lib/experience-anchors";
import {
  formatExperiencePeriod,
  parseExperienceMonth,
} from "@/lib/experience-duration";
import { cn } from "@/lib/utils";
import { LifelinePlayer } from "./lifeline-player";

function monthIndex(value: string | null, now: Date) {
  const parsed = value ? parseExperienceMonth(value) : null;
  return parsed
    ? parsed.year * 12 + parsed.month - 1
    : now.getFullYear() * 12 + now.getMonth();
}

const at = (ratio: number) => ({ "--at": ratio }) as CSSProperties;

// A label is about 11rem wide; on the narrowest wide layout that is roughly
// this share of the rule. A label closer than this to the next one goes
// above the line instead.
const LABEL_SHARE = 0.27;

/** Black and white: ink for the current job, grey for the rest, darker when it overlaps another. */
function bandShade(end: string | null, lane: number) {
  if (!end) return "var(--text)";
  return lane > 0
    ? "color-mix(in srgb, var(--text) 45%, var(--bg))"
    : "var(--line-strong)";
}

/**
 * Work history after evilrabbit's Lifeline: a rule with a tick at each new
 * year, a band in black or grey over the months spent there (bands
 * that overlap stack on top of each other), and a marker where each job
 * began with the company's logo beside its name, placed
 * by month so the gaps are to scale. Jobs sit under the line; one that would
 * crowd its neighbour sits above it, so every marker stays short. Static.
 * On a phone the rule runs top to bottom.
 *
 * The first time it comes into view it draws itself once (see LifelinePlayer
 * and `.lifeline[data-play]` in globals.css).
 */
export function ExperienceTimeline() {
  const now = new Date();
  const roles = [...experience].sort((a, b) => a.start.localeCompare(b.start));

  const first = Math.min(...roles.map((job) => monthIndex(job.start, now)));
  const last = monthIndex(null, now);
  const span = Math.max(1, last - first);
  const ratio = (month: number) => (month - first) / span;
  const where = (job: (typeof roles)[number]) =>
    ratio(monthIndex(job.start, now));

  // Newest first: a job goes above when the next label below is too close.
  const above = new Set<string>();
  let nextBelow = Infinity;
  for (const job of [...roles].reverse()) {
    if (nextBelow - where(job) < LABEL_SHARE) above.add(job.id);
    else nextBelow = where(job);
  }

  // Bands: each job's stretch in its own color, from its start month to its
  // end month (or now). Overlapping stretches stack, the later one on top.
  const bandEnds: number[] = [];
  const bands = roles.map((job) => {
    const from = monthIndex(job.start, now);
    const to = Math.max(monthIndex(job.end, now), from + 1);
    let lane = bandEnds.findIndex((end) => end <= from);
    if (lane === -1) lane = bandEnds.length;
    bandEnds[lane] = to;
    return { job, from, to, lane };
  });

  const years: number[] = [];
  for (let month = first; month <= last; month++) {
    if (month === first || month % 12 === 0) years.push(month);
  }

  return (
    <LifelinePlayer
      className="lifeline"
      data-above={above.size > 0 || undefined}
      style={{ "--months": span } as CSSProperties}
    >
      <div aria-hidden>
        <span className="lifeline-rule" />
        <span className="lifeline-head" />
        {bands.map(({ job, from, to, lane }) => (
          <span
            key={job.id}
            className="lifeline-band"
            data-ongoing={!job.end || undefined}
            style={
              {
                "--at": ratio(from),
                "--size": ratio(to) - ratio(from),
                "--lane": lane,
                "--band": bandShade(job.end, lane),
              } as CSSProperties
            }
          />
        ))}
        {years.map((month) => (
          <span key={month}>
            <span className="lifeline-tick" style={at(ratio(month))} />
            <span className="lifeline-label" style={at(ratio(month))}>
              {Math.floor(month / 12)}
            </span>
          </span>
        ))}
        <span className="lifeline-label lifeline-now" style={at(1)}>
          now
        </span>
        {roles.map((job) => (
          <span
            key={job.id}
            className="lifeline-mark"
            data-above={above.has(job.id) || undefined}
            style={at(where(job))}
          />
        ))}
      </div>

      <ol>
        {roles.map((job) => (
          <li
            key={job.id}
            className="lifeline-event"
            data-above={above.has(job.id) || undefined}
            style={at(where(job))}
          >
            {job.logo ? (
              <span
                className={cn("lifeline-logo", job.logoBackground ?? "bg-bg")}
              >
                <Image
                  src={job.logo}
                  alt=""
                  width={48}
                  height={48}
                  unoptimized
                  className={cn(
                    "size-full",
                    job.logoBackground
                      ? "object-contain p-[3px]"
                      : "object-cover",
                  )}
                />
              </span>
            ) : null}
            <p className="min-w-0 text-sm leading-[1.45]">
              <Link
                href={`/experience#${getExperienceCompanyId(job.id)}`}
                className="lifeline-company"
              >
                {job.company}
              </Link>
              {/* Wide screens: one line, "Company · Role" (see .lifeline-role). */}
              <span className="lifeline-role block text-muted sm:inline">
                {job.role}
              </span>
              <span className="lifeline-date block text-[0.8125rem] text-faint tabular-nums">
                {formatExperiencePeriod(job.start, job.end)}
              </span>
            </p>
          </li>
        ))}
      </ol>
    </LifelinePlayer>
  );
}
