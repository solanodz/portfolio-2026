const DAY = 86_400_000;
/** npm answers at most 18 months per request; a year keeps well inside it. */
const CHUNK_DAYS = 365;

const isoDay = (time: number) => new Date(time).toISOString().slice(0, 10);

/**
 * All downloads of an npm package since `since` (YYYY-MM-DD, its first
 * release). npm updates its counts once a day. Returns null when npm does not
 * answer, so the page can leave the number out instead of showing a wrong one.
 */
export async function getNpmDownloads(
  name: string,
  since: string,
): Promise<number | null> {
  const today = Date.parse(isoDay(Date.now()));
  const ranges: string[] = [];

  for (let from = Date.parse(since); from <= today; from += CHUNK_DAYS * DAY) {
    const to = Math.min(from + (CHUNK_DAYS - 1) * DAY, today);
    ranges.push(`${isoDay(from)}:${isoDay(to)}`);
  }

  try {
    const counts = await Promise.all(
      ranges.map(async (range) => {
        const response = await fetch(
          `https://api.npmjs.org/downloads/point/${range}/${name}`,
          { next: { revalidate: 86400 }, signal: AbortSignal.timeout(5000) },
        );
        if (!response.ok) throw new Error(`npm answered ${response.status}`);
        const { downloads } = (await response.json()) as { downloads?: unknown };
        if (typeof downloads !== "number") throw new Error("Unexpected answer");
        return downloads;
      }),
    );
    return counts.reduce((total, count) => total + count, 0);
  } catch (error) {
    console.warn(`Could not read npm downloads for ${name}:`, error);
    return null;
  }
}
