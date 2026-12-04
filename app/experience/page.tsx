import type { Metadata } from "next";

import { WorkPath } from "@/app/components/work-path";
import { CountUp } from "@/app/components/count-up";
import { experience } from "@/app/data";
import { getTotalExperienceMonths } from "@/lib/experience-duration";
import { pageMetadata } from "@/lib/site";

// "Now" and the job durations come from the date the page was rendered, so
// regenerate it once a day instead of keeping the build date forever.
export const revalidate = 86400;

export const metadata: Metadata = pageMetadata({
  title: "Experience — Solano de Zuasnabar",
  description:
    "Full work history of Solano de Zuasnabar — AI engineering roles, projects and the stack behind each one.",
  path: "/experience",
});

export default function ExperiencePage() {
  const roleCount = experience.length;
  const projectCount = experience.reduce((total, job) => {
    if (job.clients) {
      return (
        total +
        job.clients.reduce((clientTotal, client) => {
          return clientTotal + client.highlights.length;
        }, 0)
      );
    }
    return total + (job.highlights?.length ?? 0);
  }, 0);
  const totalMonths = getTotalExperienceMonths(experience);
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const plural = (count: number, unit: string) =>
    count === 1 ? unit : `${unit}s`;

  return (
    <main
      className="enter"
      style={{ "--enter-y": "6px" } as React.CSSProperties}
    >
      <header>
        <h1 className="font-semibold text-text">Experience</h1>
        <p className="measure mt-1 leading-[1.65] text-muted">
          A closer look at where I&apos;ve worked, the projects I&apos;ve
          shipped, and the stack behind each one.
        </p>
        <p className="measure mt-4 leading-[1.65] text-muted">
          {years > 0 ? (
            <>
              <CountUp to={years} /> {plural(years, "year")}
            </>
          ) : null}
          {years > 0 && months > 0 ? " and " : null}
          {months > 0 ? (
            <>
              <CountUp to={months} /> {plural(months, "month")}
            </>
          ) : null}{" "}
          of experience in <CountUp to={roleCount} />{" "}
          {plural(roleCount, "role")} and{" "}
          <CountUp to={projectCount} prefix="+" />{" "}
          {plural(projectCount, "project")}.
        </p>
      </header>

      <section aria-label="Work history" className="mt-16">
        <WorkPath />
      </section>
    </main>
  );
}
