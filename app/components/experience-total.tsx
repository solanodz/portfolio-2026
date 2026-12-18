import { experience } from "@/app/data";
import { getTotalExperienceMonths } from "@/lib/experience-duration";

import { CountUp } from "./count-up";

const plural = (count: number, unit: string) =>
  count === 1 ? unit : `${unit}s`;

/**
 * Time worked across every role, as "2 years and 6 months". Counting numbers
 * by default; `plain` gives the bare text, so it takes the colour around it.
 * Overlapping jobs count once (see getTotalExperienceMonths).
 */
export function ExperienceTotal({ plain = false }: { plain?: boolean }) {
  const totalMonths = getTotalExperienceMonths(experience);
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const num = (value: number) => (plain ? value : <CountUp to={value} />);

  return (
    <>
      {years > 0 ? (
        <>
          {num(years)} {plural(years, "year")}
        </>
      ) : null}
      {years > 0 && months > 0 ? " and " : null}
      {months > 0 ? (
        <>
          {num(months)} {plural(months, "month")}
        </>
      ) : null}
    </>
  );
}
