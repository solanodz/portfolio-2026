import {
  Dices,
  FlaskConical,
  Hourglass,
  ListChecks,
  Puzzle,
  Route,
  ShieldCheck,
  type LucideIcon,
  type LucideProps,
} from "lucide-react";

/**
 * Lucide's Utensils, path for path, with the fork's two strokes grouped so
 * fork and knife each move as one rigid piece.
 */
function Utensils(props: LucideProps) {
  const { size = 24, strokeWidth = 2, className, ...rest } = props;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...rest}
    >
      <g className="mark-fork">
        <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
        <path d="M7 2v20" />
      </g>
      <g className="mark-knife">
        <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
      </g>
    </svg>
  );
}

/**
 * One Lucide icon per article, chosen for the article's idea, each with its
 * own small hover motion (see `.mark-*` in globals.css):
 *
 * - taste: fork and knife, they clink
 * - prototype to production: a route, its line starts moving
 * - assume the model is wrong: a shield with a check, a firm pulse
 * - skills that agents follow: a checklist, the checks redraw
 * - evals: a flask, it swirls
 * - thinking fast and slow: an hourglass, it turns over
 * - essence and accident: a puzzle piece, it tilts into place
 * - fooled by randomness: dice, they roll a quarter turn
 */
const marks: Record<string, { name: string; Icon: LucideIcon }> = {
  "if-you-want-good-taste-you-have-to-eat": {
    name: "taste",
    Icon: Utensils as LucideIcon,
  },
  "from-prototype-to-production": { name: "route", Icon: Route },
  "shipping-ai-systems": { name: "shield", Icon: ShieldCheck },
  "writing-agent-skills": { name: "checklist", Icon: ListChecks },
  "evaluating-llm-features": { name: "flask", Icon: FlaskConical },
  "a-machine-that-only-thinks-fast": { name: "hourglass", Icon: Hourglass },
  "whats-left-when-code-is-cheap": { name: "puzzle", Icon: Puzzle },
  "fooled-by-one-good-run": { name: "dice", Icon: Dices },
};

export function ArticleIcon({ slug }: { slug: string }) {
  const mark = marks[slug];
  if (!mark) return null;
  const { Icon, name } = mark;

  return (
    <Icon
      aria-hidden
      size={22}
      strokeWidth={1.5}
      className={`row-icon mark-${name}`}
    />
  );
}
