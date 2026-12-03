/**
 * Renders `text` with each of `phrases` given the site's dotted underline.
 *
 * The copy stays a plain string wherever it is defined; only the emphasis is
 * decided here. Phrases are matched exactly, and ones that do not occur are
 * ignored.
 */
export function MarkedText({
  text,
  phrases,
}: {
  text: string;
  phrases: string[];
}) {
  const present = phrases.filter((phrase) => text.includes(phrase));

  if (present.length === 0) {
    return <>{text}</>;
  }

  const escaped = present.map((phrase) =>
    phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
  );
  const parts = text.split(new RegExp(`(${escaped.join("|")})`, "g"));

  return (
    <>
      {parts.map((part, index) =>
        present.includes(part) ? (
          <span key={index} className="mark">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}
