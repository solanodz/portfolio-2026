/**
 * A number that counts up from zero on every page load.
 *
 * The animation is pure CSS (see `.count` in globals.css): the visible digits
 * are printed by a counter, so the real value is repeated for assistive tech
 * and for anything that reads the DOM text.
 */
export function CountUp({ to, prefix }: { to: number; prefix?: string }) {
  return (
    <span className="text-text tabular-nums">
      {prefix}
      <span
        aria-hidden
        className="count"
        style={{ "--to": to } as React.CSSProperties}
      />
      <span className="sr-only">{to}</span>
    </span>
  );
}
