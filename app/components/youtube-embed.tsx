/**
 * A YouTube video inside an article, from a fenced block:
 *
 * ```youtube
 * bFcob2p6u3A | Talk title (Speaker, 19 min)
 * ```
 *
 * Served from youtube-nocookie.com so nothing is tracked until someone
 * presses play, and loaded lazily so it costs nothing above the fold.
 */
export function YouTubeEmbed({ source }: { source: string }) {
  const [rawId, ...rest] = source.split("|");
  const id = rawId.trim();
  const caption = rest.join("|").trim();

  if (!/^[\w-]{6,20}$/.test(id)) return null;

  return (
    <figure className="mt-8">
      <div className="relative aspect-video overflow-hidden rounded-lg border border-line bg-bg-subtle">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?rel=0`}
          title={caption || "YouTube video"}
          loading="lazy"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="absolute inset-0 size-full"
        />
      </div>
      {caption ? (
        <figcaption className="mt-3 text-sm text-muted">{caption}</figcaption>
      ) : null}
    </figure>
  );
}
